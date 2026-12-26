import math
import re
from collections.abc import Awaitable, Callable
from datetime import datetime, timezone
from itertools import combinations
from typing import Any, TypeVar
from uuid import uuid4

from cdi_pilot.ai import MistralConfigurationError, MistralResponseError
from cdi_pilot.domain import (
    compute_priority_score,
    deterministic_findings,
    override_priority_scores,
    priority_scores,
    validate_priority_weights,
    validate_transition,
)
from cdi_pilot.runner import PilotRunner
from cdi_pilot.schemas import (
    HumanDecision,
    PriorityConfirmation,
    PriorityInput,
    PriorityResult,
    QualityInput,
    SimilarityDecision,
    SimilarityInput,
)
from db.models.pilot import (
    AuditEvent,
    Clarification,
    Demand,
    DemandVersion,
    FactoryExport,
    MergeGroup,
    PriorityAssessment,
    QualityAssessment,
    SimilaritySuggestion,
    StatusHistory,
)
from env.pilot import env as pilot_env
from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import col

from api.pilot_security import PilotActor, require_role


ModelT = TypeVar("ModelT")


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


async def _run_ai(operation: Callable[[], Awaitable[ModelT]]) -> ModelT:
    try:
        return await operation()
    except MistralConfigurationError as error:
        raise HTTPException(status_code=503, detail=str(error)) from error
    except MistralResponseError as error:
        raise HTTPException(status_code=502, detail=str(error)) from error


async def _get_demand(session: AsyncSession, demand_id: str) -> Demand:
    demand = await session.get(Demand, demand_id)
    if demand is None:
        raise HTTPException(status_code=404, detail="Demand nicht gefunden")
    return demand


async def _latest_version(session: AsyncSession, demand_id: str) -> DemandVersion:
    result = await session.execute(
        select(DemandVersion).where(col(DemandVersion.demand_id) == demand_id).order_by(col(DemandVersion.version).desc()).limit(1)
    )
    version = result.scalars().first()
    if version is None:
        raise HTTPException(status_code=409, detail="Für den Demand fehlt eine Demand-Version")
    return version


async def _latest_assessment(session: AsyncSession, demand_id: str, version: int) -> QualityAssessment:
    result = await session.execute(
        select(QualityAssessment)
        .where(col(QualityAssessment.demand_id) == demand_id, col(QualityAssessment.version) == version)
        .order_by(col(QualityAssessment.id).desc())
        .limit(1)
    )
    assessment = result.scalars().first()
    if assessment is None:
        raise HTTPException(status_code=409, detail="Für die aktuelle Version fehlt eine Qualitätsprüfung")
    return assessment


async def _latest_priority(session: AsyncSession, demand_id: str, version: int, *, confirmed_only: bool = False) -> PriorityAssessment:
    query = select(PriorityAssessment).where(
        col(PriorityAssessment.demand_id) == demand_id,
        col(PriorityAssessment.version) == version,
    )
    if confirmed_only:
        query = query.where(col(PriorityAssessment.status) == "Bestätigt")
    result = await session.execute(query.order_by(col(PriorityAssessment.id).desc()).limit(1))
    priority = result.scalars().first()
    if priority is None:
        detail = "Für die aktuelle Version fehlt eine bestätigte Priorisierung" if confirmed_only else "Für die aktuelle Version fehlt eine Priorisierung"
        raise HTTPException(status_code=409, detail=detail)
    return priority


async def _audit(
    session: AsyncSession,
    actor: PilotActor,
    action: str,
    demand_id: str | None = None,
    details: dict[str, Any] | None = None,
) -> None:
    session.add(
        AuditEvent(
            demand_id=demand_id,
            actor_role=actor.role,
            actor_id=actor.actor_id,
            action=action,
            details=details or {},
        )
    )


async def _set_status(
    session: AsyncSession,
    demand: Demand,
    actor: PilotActor,
    next_status: str,
    note: str,
) -> None:
    try:
        validate_transition(demand.status, next_status)
    except ValueError as error:
        raise HTTPException(status_code=409, detail=str(error)) from error
    previous = demand.status
    demand.status = next_status
    demand.updated_at = utcnow()
    session.add(StatusHistory(demand_id=demand.id, status=next_status, note=note))
    await _audit(
        session,
        actor,
        "status_changed",
        demand.id,
        {"from": previous, "to": next_status, "note": note},
    )


def _demand_dict(demand: Demand, version: DemandVersion | None = None) -> dict[str, Any]:
    return {
        "id": demand.id,
        "demand_number": f"D-{demand.demand_number:05d}" if demand.demand_number is not None else None,
        "title": demand.title,
        "status": demand.status,
        "form_data": demand.form_data,
        "current_version": version.version if version else None,
        "created_at": demand.created_at.isoformat() if demand.created_at else None,
        "updated_at": demand.updated_at.isoformat() if demand.updated_at else None,
    }


async def list_demands(session: AsyncSession, actor: PilotActor) -> list[dict[str, Any]]:
    require_role(actor, "author", "demand_manager", "portfolio")
    result = await session.execute(select(Demand).order_by(col(Demand.demand_number).desc()))
    demands = result.scalars().all()
    return [_demand_dict(demand) for demand in demands]


async def create_demand(
    session: AsyncSession,
    actor: PilotActor,
    title: str,
    form_data: dict[str, Any],
) -> dict[str, Any]:
    require_role(actor, "author", "demand_manager")
    cleaned_title = title.strip()
    if not cleaned_title:
        raise HTTPException(status_code=422, detail="Titel darf nicht leer sein")
    data = dict(form_data)
    data["title"] = cleaned_title
    demand = Demand(id=str(uuid4()), title=cleaned_title, status="Erfasst", form_data=data)
    session.add(demand)
    await session.flush()
    version = DemandVersion(demand_id=demand.id, version=1, form_data=data, created_by=actor.actor_id)
    session.add(version)
    await _audit(session, actor, "demand_created", demand.id, {"title": cleaned_title})
    await session.commit()
    await session.refresh(demand)
    return _demand_dict(demand, version)


async def get_demand_detail(session: AsyncSession, actor: PilotActor, demand_id: str) -> dict[str, Any]:
    require_role(actor, "author", "demand_manager", "portfolio")
    demand = await _get_demand(session, demand_id)
    version = await _latest_version(session, demand_id)
    versions = (await session.execute(
        select(DemandVersion).where(col(DemandVersion.demand_id) == demand_id).order_by(col(DemandVersion.version).desc())
    )).scalars().all()
    assessments = (await session.execute(
        select(QualityAssessment).where(col(QualityAssessment.demand_id) == demand_id).order_by(col(QualityAssessment.id).desc())
    )).scalars().all()
    clarifications = (await session.execute(
        select(Clarification).where(col(Clarification.demand_id) == demand_id).order_by(col(Clarification.id).desc())
    )).scalars().all()
    priorities = (await session.execute(
        select(PriorityAssessment).where(col(PriorityAssessment.demand_id) == demand_id).order_by(col(PriorityAssessment.id).desc())
    )).scalars().all()
    similarities = (await session.execute(
        select(SimilaritySuggestion).where(
            (col(SimilaritySuggestion.demand_id) == demand_id) | (col(SimilaritySuggestion.other_demand_id) == demand_id)
        ).order_by(col(SimilaritySuggestion.id).desc())
    )).scalars().all()
    audits = (await session.execute(
        select(AuditEvent).where(col(AuditEvent.demand_id) == demand_id).order_by(col(AuditEvent.id).desc()).limit(100)
    )).scalars().all()
    exports = (await session.execute(
        select(FactoryExport).where(col(FactoryExport.demand_id) == demand_id).order_by(col(FactoryExport.id).desc())
    )).scalars().all()
    return {
        **_demand_dict(demand, version),
        "versions": [
            {"id": item.id, "version": item.version, "form_data": item.form_data, "created_by": item.created_by, "created_at": item.created_at}
            for item in versions
        ],
        "assessments": [
            {
                "id": item.id,
                "version": item.version,
                "model_name": item.model_name,
                "prompt_version": item.prompt_version,
                "result": item.result,
                "created_by": item.created_by,
                "created_at": item.created_at,
            }
            for item in assessments
        ],
        "clarifications": [
            {
                "id": item.id,
                "assessment_id": item.assessment_id,
                "field_name": item.field_name,
                "question": item.question,
                "status": item.status,
                "answer": item.answer,
                "created_by": item.created_by,
                "created_at": item.created_at,
                "answered_at": item.answered_at,
            }
            for item in clarifications
        ],
        "priorities": [
            {
                "id": item.id,
                "version": item.version,
                "scores": item.scores,
                "result": item.result,
                "weights": item.weights,
                "weighted_score": item.weighted_score,
                "summary": item.summary,
                "status": item.status,
                "created_by": item.created_by,
                "created_at": item.created_at,
            }
            for item in priorities
        ],
        "similarities": [
            {
                "id": item.id,
                "demand_id": item.demand_id,
                "other_demand_id": item.other_demand_id,
                "classification": item.classification,
                "score": item.score,
                "rationale": item.rationale,
                "evidence": item.evidence,
                "status": item.status,
                "created_at": item.created_at,
            }
            for item in similarities
        ],
        "exports": [
            {
                "id": item.id,
                "export_key": item.export_key,
                "status": item.status,
                "payload": item.payload,
                "created_by": item.created_by,
                "created_at": item.created_at,
                "confirmed_at": item.confirmed_at,
            }
            for item in exports
        ],
        "audit": [
            {
                "id": item.id,
                "actor_role": item.actor_role,
                "actor_id": item.actor_id,
                "action": item.action,
                "details": item.details,
                "created_at": item.created_at,
            }
            for item in audits
        ],
    }


async def add_version(
    session: AsyncSession,
    actor: PilotActor,
    demand_id: str,
    form_data: dict[str, Any],
) -> dict[str, Any]:
    require_role(actor, "author", "demand_manager")
    demand = await _get_demand(session, demand_id)
    previous = await _latest_version(session, demand_id)
    open_questions = (await session.execute(
        select(Clarification).where(col(Clarification.demand_id) == demand.id, col(Clarification.status) == "Offen")
    )).scalars().all()
    if open_questions:
        raise HTTPException(status_code=409, detail="Offene Rückfragen müssen über ihre vorgesehenen Antwortfelder bearbeitet werden")
    if demand.status in {"Übertragen", "Zusammengeführt"}:
        raise HTTPException(status_code=409, detail="Dieser Demand ist für weitere Versionen gesperrt")
    data = dict(form_data)
    data["title"] = str(data.get("title") or demand.title).strip()
    if not data["title"]:
        raise HTTPException(status_code=422, detail="Titel darf nicht leer sein")
    version = DemandVersion(
        demand_id=demand.id,
        version=previous.version + 1,
        form_data=data,
        created_by=actor.actor_id,
    )
    session.add(version)
    demand.form_data = data
    demand.title = str(data["title"])
    demand.updated_at = utcnow()
    if demand.status != "In Prüfung":
        await _set_status(session, demand, actor, "In Prüfung", "Neue Demand-Version zur erneuten Qualitätsprüfung")
    await _audit(session, actor, "version_created", demand.id, {"version": version.version})
    await session.commit()
    return _demand_dict(demand, version)


async def assess_quality(
    session: AsyncSession,
    runner: PilotRunner,
    actor: PilotActor,
    demand_id: str,
) -> dict[str, Any]:
    require_role(actor, "demand_manager")
    demand = await _get_demand(session, demand_id)
    version = await _latest_version(session, demand_id)
    if demand.status not in {"Erfasst", "In Prüfung"}:
        raise HTTPException(status_code=409, detail="Qualitätsprüfung ist im aktuellen Status nicht zulässig")
    deterministic = [finding.model_dump() for finding in deterministic_findings(version.form_data)]
    input_data = QualityInput(
        demand_id=demand.id,
        version=version.version,
        form_data=version.form_data,
        deterministic=deterministic,
    )
    result = await _run_ai(lambda: runner.quality(input_data, deterministic))
    combined = {
        "ai": result.model_dump(),
        "deterministic": deterministic,
        "decision": "human_required",
    }
    assessment = QualityAssessment(
        demand_id=demand.id,
        version=version.version,
        model_name=pilot_env.cdi_model,
        prompt_version=pilot_env.cdi_prompt_version,
        result=combined,
        created_by=actor.actor_id,
    )
    session.add(assessment)
    await session.flush()
    if demand.status == "Erfasst":
        await _set_status(session, demand, actor, "In Prüfung", "KI-Qualitätsvorschlag gespeichert; menschliche Prüfung erforderlich")
    await _audit(session, actor, "quality_assessed", demand.id, {"version": version.version, "assessment_id": assessment.id})
    await session.commit()
    await session.refresh(assessment)
    return {
        "id": assessment.id,
        "demand_id": demand.id,
        "version": version.version,
        "result": combined,
        "status": demand.status,
    }


async def create_clarification(
    session: AsyncSession,
    actor: PilotActor,
    demand_id: str,
    field_name: str,
    question: str,
    assessment_id: int | None,
) -> dict[str, Any]:
    require_role(actor, "demand_manager")
    demand = await _get_demand(session, demand_id)
    version = await _latest_version(session, demand_id)
    if not field_name.strip() or not question.strip():
        raise HTTPException(status_code=422, detail="Feldname und Rückfrage dürfen nicht leer sein")
    if demand.status not in {"In Prüfung", "Rückfrage offen"}:
        raise HTTPException(status_code=409, detail="Rückfragen sind nur während der Qualitätsprüfung zulässig")
    if assessment_id is not None:
        assessment = await session.get(QualityAssessment, assessment_id)
        if assessment is None or assessment.demand_id != demand_id:
            raise HTTPException(status_code=404, detail="Qualitätsprüfung nicht gefunden")
        if assessment.version != version.version:
            raise HTTPException(status_code=409, detail="Die Qualitätsprüfung gehört nicht zur aktuellen Demand-Version")
    else:
        await _latest_assessment(session, demand.id, version.version)
    duplicate = (await session.execute(
        select(Clarification).where(
            col(Clarification.demand_id) == demand.id,
            col(Clarification.field_name) == field_name.strip(),
            col(Clarification.status) == "Offen",
        )
    )).scalars().first()
    if duplicate is not None:
        raise HTTPException(status_code=409, detail="Für dieses Feld ist bereits eine Rückfrage offen")
    clarification = Clarification(
        demand_id=demand.id,
        assessment_id=assessment_id,
        field_name=field_name.strip(),
        question=question.strip(),
        status="Offen",
        created_by=actor.actor_id,
    )
    session.add(clarification)
    if demand.status == "In Prüfung":
        await _set_status(session, demand, actor, "Rückfrage offen", f"Gezielte Rückfrage zu {field_name}")
    await _audit(session, actor, "clarification_created", demand.id, {"field": field_name.strip(), "version": version.version})
    await session.commit()
    await session.refresh(clarification)
    return {"id": clarification.id, "demand_id": demand.id, "field_name": clarification.field_name, "status": clarification.status}


async def answer_clarification(
    session: AsyncSession,
    actor: PilotActor,
    clarification_id: int,
    answer: str,
) -> dict[str, Any]:
    require_role(actor, "author")
    if not answer.strip():
        raise HTTPException(status_code=422, detail="Die Antwort darf nicht leer sein")
    clarification = await session.get(Clarification, clarification_id)
    if clarification is None:
        raise HTTPException(status_code=404, detail="Rückfrage nicht gefunden")
    if clarification.status != "Offen":
        raise HTTPException(status_code=409, detail="Diese Rückfrage wurde bereits beantwortet")
    demand = await _get_demand(session, clarification.demand_id)
    previous = await _latest_version(session, demand.id)
    data = dict(previous.form_data)
    data[clarification.field_name] = answer.strip()
    clarification.status = "Beantwortet"
    clarification.answer = answer.strip()
    clarification.answered_at = utcnow()
    version = DemandVersion(
        demand_id=demand.id,
        version=previous.version + 1,
        form_data=data,
        created_by=actor.actor_id,
    )
    session.add(version)
    demand.form_data = data
    if clarification.field_name == "title":
        demand.title = answer.strip()
    demand.updated_at = utcnow()
    remaining = (await session.execute(
        select(Clarification).where(
            col(Clarification.demand_id) == demand.id,
            col(Clarification.status) == "Offen",
            col(Clarification.id) != clarification.id,
        )
    )).scalars().all()
    if remaining:
        await _audit(session, actor, "clarification_answered", demand.id, {"clarification_id": clarification.id, "version": version.version, "remaining_open": len(remaining)})
    else:
        await _set_status(session, demand, actor, "In Prüfung", f"Antwort zu {clarification.field_name} eingegangen")
        await _audit(session, actor, "clarification_answered", demand.id, {"clarification_id": clarification.id, "version": version.version})
    await session.commit()
    return {"id": clarification.id, "status": clarification.status, "new_version": version.version, "demand_status": demand.status}


async def decide_demand(
    session: AsyncSession,
    actor: PilotActor,
    demand_id: str,
    decision: HumanDecision,
) -> dict[str, Any]:
    require_role(actor, "demand_manager")
    if not decision.note.strip():
        raise HTTPException(status_code=422, detail="Die Entscheidung benötigt eine Begründung")
    demand = await _get_demand(session, demand_id)
    if demand.status != "In Prüfung":
        raise HTTPException(status_code=409, detail="Eine menschliche Entscheidung ist nur im Status „In Prüfung“ zulässig")
    version = await _latest_version(session, demand_id)
    open_questions = (await session.execute(
        select(Clarification).where(col(Clarification.demand_id) == demand.id, col(Clarification.status) == "Offen")
    )).scalars().all()
    if decision.decision == "accept" and open_questions:
        raise HTTPException(status_code=409, detail="Vor der Annahme müssen alle Rückfragen beantwortet sein")
    assessment = await _latest_assessment(session, demand.id, version.version)
    findings = list(assessment.result.get("deterministic", [])) + list(assessment.result.get("ai", {}).get("findings", []))
    critical = [finding for finding in findings if finding.get("severity") == "critical"]
    if decision.decision == "accept" and critical and not decision.override_findings:
        raise HTTPException(status_code=409, detail="Kritische Befunde erfordern eine ausdrückliche menschliche Override-Begründung")
    next_status = {"accept": "Qualifiziert", "reject": "Abgelehnt", "hold": "Zurückgestellt"}[decision.decision]
    await _set_status(session, demand, actor, next_status, decision.note)
    await _audit(session, actor, f"decision_{decision.decision}", demand.id, {"note": decision.note, "version": version.version, "override_findings": decision.override_findings, "critical_findings": len(critical)})
    await session.commit()
    return {"demand_id": demand.id, "status": demand.status, "decision": decision.decision}


async def assess_priority(
    session: AsyncSession,
    runner: PilotRunner,
    actor: PilotActor,
    demand_id: str,
    weights: dict[str, float] | None = None,
) -> dict[str, Any]:
    require_role(actor, "portfolio")
    demand = await _get_demand(session, demand_id)
    if demand.status not in {"Qualifiziert", "Priorisiert"}:
        raise HTTPException(status_code=409, detail="Nur qualifizierte Demands können priorisiert werden")
    version = await _latest_version(session, demand_id)
    try:
        selected_weights = validate_priority_weights(weights)
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error
    result = await _run_ai(lambda: runner.priority(PriorityInput(demand_id=demand.id, version=version.version, form_data=version.form_data, weights=selected_weights)))
    score = compute_priority_score(result, selected_weights)
    assessment = PriorityAssessment(
        demand_id=demand.id,
        version=version.version,
        model_name=pilot_env.cdi_model,
        prompt_version=pilot_env.cdi_prompt_version,
        scores=priority_scores(result),
        result=result.model_dump(mode="json"),
        weights=selected_weights,
        weighted_score=score,
        summary=result.summary,
        status="Vorschlag",
        created_by=actor.actor_id,
    )
    session.add(assessment)
    await _audit(session, actor, "priority_suggested", demand.id, {"version": version.version, "score": score})
    await session.commit()
    await session.refresh(assessment)
    return {"id": assessment.id, "demand_id": demand.id, "weighted_score": score, "status": assessment.status, "scores": assessment.scores}


async def confirm_priority(
    session: AsyncSession,
    actor: PilotActor,
    demand_id: str,
    confirmation: PriorityConfirmation,
) -> dict[str, Any]:
    require_role(actor, "portfolio")
    if not confirmation.note.strip():
        raise HTTPException(status_code=422, detail="Die Priorisierungsbestätigung benötigt eine Begründung")
    demand = await _get_demand(session, demand_id)
    version = await _latest_version(session, demand_id)
    suggestion = await _latest_priority(session, demand.id, version.version)
    if suggestion.status != "Vorschlag":
        raise HTTPException(status_code=409, detail="Die aktuelle Priorisierung wurde bereits bestätigt")
    result = PriorityResult.model_validate(
        suggestion.result or {
            **{key: {"score": value, "rationale": "Menschlich bestätigt", "evidence": ""} for key, value in suggestion.scores.items()},
            "summary": suggestion.summary,
        }
    )
    try:
        if confirmation.scores:
            result = override_priority_scores(result, confirmation.scores)
        score = compute_priority_score(result, suggestion.weights)
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error
    suggestion.scores = priority_scores(result)
    suggestion.result = result.model_dump(mode="json")
    suggestion.weighted_score = score
    suggestion.summary = result.summary
    suggestion.status = "Bestätigt"
    if demand.status == "Qualifiziert":
        await _set_status(session, demand, actor, "Priorisiert", confirmation.note)
    await _audit(session, actor, "priority_confirmed", demand.id, {"score": score, "note": confirmation.note, "overrides": confirmation.scores or {}})
    await session.commit()
    return {"demand_id": demand.id, "status": demand.status, "weighted_score": score, "scores": suggestion.scores}


async def list_priority(session: AsyncSession, actor: PilotActor) -> list[dict[str, Any]]:
    require_role(actor, "portfolio", "demand_manager")
    demands = (await session.execute(select(Demand).where(col(Demand.status).in_(["Qualifiziert", "Priorisiert", "Übergabe bereit"])))).scalars().all()
    items = []
    for demand in demands:
        version = await _latest_version(session, demand.id)
        result = await session.execute(
            select(PriorityAssessment)
            .where(col(PriorityAssessment.demand_id) == demand.id, col(PriorityAssessment.version) == version.version, col(PriorityAssessment.status) == "Bestätigt")
            .order_by(col(PriorityAssessment.id).desc())
            .limit(1)
        )
        priority = result.scalars().first()
        items.append({**_demand_dict(demand, version), "weighted_score": priority.weighted_score if priority else None, "priority_status": priority.status if priority else "Nicht bestätigt"})
    return sorted(items, key=lambda item: item["weighted_score"] if item["weighted_score"] is not None else -1, reverse=True)


_SIMILARITY_FIELDS = ("title", "description", "problem", "outcome", "benefitDescription", "strategicObjective")
_SIMILARITY_STOPWORDS = frozenset("der die das und oder für mit von zu den dem des ein eine einen im in auf ist werden soll bitte demand vorhaben".split())


def _similarity_tokens(form_data: dict[str, Any]) -> set[str]:
    text = " ".join(str(form_data.get(field, "")) for field in _SIMILARITY_FIELDS)
    return set(re.findall(r"[\wäöüß]+", text.lower(), flags=re.UNICODE)) - _SIMILARITY_STOPWORDS


def _candidate_score(left: dict[str, Any], right: dict[str, Any]) -> float:
    left_tokens = _similarity_tokens(left)
    right_tokens = _similarity_tokens(right)
    union = left_tokens | right_tokens
    score = len(left_tokens & right_tokens) / len(union) if union else 0.0
    left_title = str(left.get("title", "")).strip().casefold()
    right_title = str(right.get("title", "")).strip().casefold()
    if left_title and left_title == right_title:
        score = max(score, 0.95)
    return round(score, 4)


async def assess_similarity_candidates(
    session: AsyncSession,
    runner: PilotRunner,
    actor: PilotActor,
    max_candidates: int = 10,
    threshold: float = 0.15,
) -> list[dict[str, Any]]:
    require_role(actor, "portfolio")
    if not 1 <= max_candidates <= 25 or not math.isfinite(threshold) or not 0 <= threshold <= 1:
        raise HTTPException(status_code=422, detail="Ungültige Begrenzung oder Schwelle für Ähnlichkeitskandidaten")
    allowed = {"Qualifiziert", "Priorisiert", "Übergabe bereit"}
    demands = (await session.execute(select(Demand).where(col(Demand.status).in_(allowed)).order_by(col(Demand.demand_number)))).scalars().all()
    versions = {demand.id: await _latest_version(session, demand.id) for demand in demands}
    candidates = []
    for left, right in combinations(demands, 2):
        score = _candidate_score(versions[left.id].form_data, versions[right.id].form_data)
        if score >= threshold:
            candidates.append((score, left, right))
    candidates.sort(key=lambda item: item[0], reverse=True)
    results = []
    for candidate_score, left, right in candidates[:max_candidates]:
        left_version = versions[left.id]
        right_version = versions[right.id]
        result = await _run_ai(lambda: runner.similarity(
            SimilarityInput(
                left=QualityInput(demand_id=left.id, version=left_version.version, form_data=left_version.form_data),
                right=QualityInput(demand_id=right.id, version=right_version.version, form_data=right_version.form_data),
            )
        ))
        suggestion = SimilaritySuggestion(
            demand_id=left.id,
            other_demand_id=right.id,
            classification=result.classification,
            score=result.score,
            rationale=result.rationale,
            evidence=result.evidence,
            model_name=pilot_env.cdi_model,
            prompt_version=pilot_env.cdi_prompt_version,
            status="Vorschlag",
        )
        session.add(suggestion)
        await session.flush()
        await _audit(session, actor, "similarity_suggested", left.id, {"other_demand_id": right.id, "classification": result.classification, "candidate_score": candidate_score})
        await _audit(session, actor, "similarity_suggested", right.id, {"other_demand_id": left.id, "classification": result.classification, "candidate_score": candidate_score})
        results.append({
            "id": suggestion.id,
            "demand_id": left.id,
            "other_demand_id": right.id,
            "candidate_score": candidate_score,
            "classification": suggestion.classification,
            "score": suggestion.score,
            "status": suggestion.status,
            "rationale": suggestion.rationale,
        })
    if results:
        await session.commit()
    return results


async def assess_similarity(
    session: AsyncSession,
    runner: PilotRunner,
    actor: PilotActor,
    left_id: str,
    right_id: str,
) -> dict[str, Any]:
    require_role(actor, "portfolio")
    if left_id == right_id:
        raise HTTPException(status_code=422, detail="Ein Demand kann nicht mit sich selbst verglichen werden")
    left = await _get_demand(session, left_id)
    right = await _get_demand(session, right_id)
    allowed = {"Qualifiziert", "Priorisiert", "Übergabe bereit"}
    if left.status not in allowed or right.status not in allowed:
        raise HTTPException(status_code=409, detail="Nur qualifizierte Demands können auf Überschneidungen geprüft werden")
    left_version = await _latest_version(session, left.id)
    right_version = await _latest_version(session, right.id)
    result = await _run_ai(lambda: runner.similarity(
        SimilarityInput(
            left=QualityInput(demand_id=left.id, version=left_version.version, form_data=left_version.form_data),
            right=QualityInput(demand_id=right.id, version=right_version.version, form_data=right_version.form_data),
        )
    ))
    suggestion = SimilaritySuggestion(
        demand_id=left.id,
        other_demand_id=right.id,
        classification=result.classification,
        score=result.score,
        rationale=result.rationale,
        evidence=result.evidence,
        model_name=pilot_env.cdi_model,
        prompt_version=pilot_env.cdi_prompt_version,
        status="Vorschlag",
    )
    session.add(suggestion)
    await session.flush()
    await _audit(session, actor, "similarity_suggested", left.id, {"other_demand_id": right.id, "classification": result.classification})
    await _audit(session, actor, "similarity_suggested", right.id, {"other_demand_id": left.id, "classification": result.classification})
    await session.commit()
    await session.refresh(suggestion)
    return {"id": suggestion.id, "classification": suggestion.classification, "score": suggestion.score, "status": suggestion.status, "rationale": suggestion.rationale}


async def decide_similarity(
    session: AsyncSession,
    actor: PilotActor,
    suggestion_id: int,
    decision: SimilarityDecision,
) -> dict[str, Any]:
    require_role(actor, "portfolio")
    if not decision.note.strip():
        raise HTTPException(status_code=422, detail="Die Ähnlichkeitsentscheidung benötigt eine Begründung")
    suggestion = await session.get(SimilaritySuggestion, suggestion_id)
    if suggestion is None:
        raise HTTPException(status_code=404, detail="Ähnlichkeitsvorschlag nicht gefunden")
    if suggestion.status != "Vorschlag":
        raise HTTPException(status_code=409, detail="Dieser Vorschlag wurde bereits entschieden")
    left = await _get_demand(session, suggestion.demand_id)
    right = await _get_demand(session, suggestion.other_demand_id)
    if decision.decision == "keep_separate":
        suggestion.status = "Getrennt"
        await _audit(session, actor, "similarity_keep_separate", left.id, {"suggestion_id": suggestion.id, "note": decision.note})
        await session.commit()
        return {"id": suggestion.id, "status": suggestion.status}
    target_id = decision.target_demand_id or left.id
    if target_id not in {left.id, right.id}:
        raise HTTPException(status_code=422, detail="Ziel-Demand muss einer der beiden verglichenen Demands sein")
    source = right if target_id == left.id else left
    target = left if target_id == left.id else right
    if source.status == "Zusammengeführt" or target.status == "Zusammengeführt":
        raise HTTPException(status_code=409, detail="Ein bereits zusammengeführtes Demand kann nicht erneut zusammengeführt werden")
    group = MergeGroup(target_demand_id=target.id, source_demand_ids=[source.id], note=decision.note, created_by=actor.actor_id)
    session.add(group)
    suggestion.status = "Zusammengeführt"
    await _set_status(session, source, actor, "Zusammengeführt", f"In {target.id} zusammengeführt: {decision.note}")
    await _audit(session, actor, "demands_merged", target.id, {"source_demand_id": source.id, "suggestion_id": suggestion.id, "note": decision.note})
    await session.commit()
    return {"id": suggestion.id, "status": suggestion.status, "target_demand_id": target.id, "source_demand_id": source.id}


async def create_export(
    session: AsyncSession,
    actor: PilotActor,
    demand_id: str,
    idempotency_key: str,
) -> dict[str, Any]:
    require_role(actor, "portfolio")
    if not idempotency_key.strip():
        raise HTTPException(status_code=422, detail="Idempotency-Key darf nicht leer sein")
    existing = (await session.execute(select(FactoryExport).where(col(FactoryExport.export_key) == idempotency_key.strip()))).scalars().first()
    if existing is not None:
        if existing.demand_id != demand_id:
            raise HTTPException(status_code=409, detail="Der Idempotency-Key wurde bereits für einen anderen Demand verwendet")
        return {"id": existing.id, "export_key": existing.export_key, "status": existing.status, "payload": existing.payload, "idempotent_replay": True}
    demand = await _get_demand(session, demand_id)
    if demand.status not in {"Priorisiert", "Übergabe bereit"}:
        raise HTTPException(status_code=409, detail="Nur priorisierte Demands können exportiert werden")
    version = await _latest_version(session, demand_id)
    priority = await _latest_priority(session, demand_id, version.version, confirmed_only=True)
    assessment = await _latest_assessment(session, demand_id, version.version)
    acceptance_events = (await session.execute(
        select(AuditEvent).where(col(AuditEvent.demand_id) == demand.id, col(AuditEvent.action) == "decision_accept")
    )).scalars().all()
    if not any(event.details.get("version") == version.version for event in acceptance_events):
        raise HTTPException(status_code=409, detail="Vor dem Export muss die aktuelle Version menschlich akzeptiert sein")
    merges = (await session.execute(select(MergeGroup).where(col(MergeGroup.target_demand_id) == demand.id))).scalars().all()
    payload = {
        "schema_version": "cdi-factory-export-1",
        "export_key": idempotency_key.strip(),
        "exported_at": utcnow().isoformat(),
        "demand": _demand_dict(demand, version),
        "quality": {"assessment_id": assessment.id, "result": assessment.result, "human_acceptance": "erforderlich und protokolliert"},
        "priority": {"weighted_score": priority.weighted_score, "scores": priority.scores, "weights": priority.weights, "summary": priority.summary, "status": priority.status},
        "merged_source_demand_ids": [source for group in merges for source in group.source_demand_ids],
        "handoff": "Lokaler Pilot: Export erzeugt, noch nicht an ein externes Factory-System übertragen",
    }
    export = FactoryExport(demand_id=demand.id, export_key=idempotency_key.strip(), payload=payload, status="Erstellt", created_by=actor.actor_id)
    session.add(export)
    await session.flush()
    if demand.status == "Priorisiert":
        await _set_status(session, demand, actor, "Übergabe bereit", "Factory-Export erstellt; externe Übertragung nicht erfolgt")
    await _audit(session, actor, "factory_export_created", demand.id, {"export_key": idempotency_key, "export_id": export.id})
    await session.commit()
    await session.refresh(export)
    return {"id": export.id, "export_key": export.export_key, "status": export.status, "payload": export.payload, "idempotent_replay": False}


async def confirm_export(session: AsyncSession, actor: PilotActor, export_id: int, note: str) -> dict[str, Any]:
    require_role(actor, "portfolio")
    if not note.strip():
        raise HTTPException(status_code=422, detail="Die Bestätigung benötigt eine kurze Begründung")
    export = await session.get(FactoryExport, export_id)
    if export is None:
        raise HTTPException(status_code=404, detail="Factory-Export nicht gefunden")
    if export.status != "Erstellt":
        raise HTTPException(status_code=409, detail="Dieser Export wurde bereits bestätigt")
    demand = await _get_demand(session, export.demand_id)
    export.status = "Manuell bestätigt"
    export.confirmed_at = utcnow()
    await _set_status(session, demand, actor, "Übertragen", note or "Manuelle Übergabe im lokalen Piloten bestätigt")
    await _audit(session, actor, "factory_export_confirmed", demand.id, {"export_id": export.id, "note": note, "external_transfer": False})
    await session.commit()
    return {"id": export.id, "status": export.status, "demand_status": demand.status, "external_transfer": False}
