import json
from itertools import count

import pytest
import pytest_asyncio
from cdi_pilot.domain import DEFAULT_WEIGHTS
from cdi_pilot.schemas import (
    CriterionScore,
    HumanDecision,
    PriorityConfirmation,
    PriorityResult,
    QualityResult,
    SimilarityDecision,
    SimilarityResult,
)
from db.models import SQLModel
from db.models.pilot import AuditEvent, Clarification, Demand, FactoryExport, PriorityAssessment
from fastapi import HTTPException
from sqlalchemy import event, select
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from api import pilot_service
from api.pilot_security import PilotActor


class FakeRunner:
    async def quality(self, input_data, deterministic):
        return QualityResult(
            summary="Synthetische KI-Prüfung",
            findings=[],
            completeness="complete",
            plausibility="plausible",
        )

    async def priority(self, input_data):
        return PriorityResult(
            strategic=CriterionScore(score=5, rationale="Strategie evidenz", evidence="Strategie"),
            urgency=CriterionScore(score=4, rationale="Dringlichkeit evidenz", evidence="Frist"),
            benefit=CriterionScore(score=3, rationale="Nutzen evidenz", evidence="KPI"),
            risk=CriterionScore(score=2, rationale="Risiko evidenz", evidence="Risiko"),
            feasibility=CriterionScore(score=1, rationale="Machbarkeit evidenz", evidence="Aufwand"),
            summary="Synthetische Priorisierung",
        )

    async def similarity(self, input_data):
        return SimilarityResult(
            classification="duplicate",
            score=0.9,
            rationale="Gleicher synthetischer Bedarf",
            evidence="Gleicher Titel",
            recommended_action="merge",
        )


@pytest_asyncio.fixture
async def session():
    engine = create_async_engine("sqlite+aiosqlite:///:memory:")
    numbers = count(1)

    @event.listens_for(engine.sync_engine, "connect")
    def register_nextval(dbapi_connection, _connection_record):
        dbapi_connection.create_function("nextval", 1, lambda _name: next(numbers))

    async with engine.begin() as connection:
        await connection.run_sync(SQLModel.metadata.create_all)
    maker = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    async with maker() as database_session:
        yield database_session
    await engine.dispose()


def actor(role: str) -> PilotActor:
    return PilotActor(role=role, actor_id=f"{role}-test")


def complete_form(title: str = "Synthetischer Demand") -> dict:
    return {
        "title": title,
        "description": "Eine vollständige synthetische Beschreibung.",
        "owner": "Ada Example",
        "organisation": "Technology",
        "contact": "Fachteam",
        "demandType": "Automatisierung",
        "problem": "Ein manueller Prozess verursacht Aufwand.",
        "affected": "Mitarbeitende",
        "inaction": "Der Aufwand bleibt bestehen.",
        "outcome": "Der Prozess ist automatisiert.",
        "success": "Die Bearbeitungszeit sinkt nachweisbar.",
        "benefitDescription": "Weniger manuelle Arbeit.",
        "quantified": "Nein",
        "strategicObjective": "Digitale Strategie",
        "scope": "Ein Prozess",
        "size": "M",
        "budget": "Nein",
        "confirmation": True,
        "desiredStartDate": "2027-01-01",
        "deadlineDate": "2027-02-01",
    }


async def create_demand(session: AsyncSession, form: dict | None = None, title: str = "Synthetischer Demand"):
    return await pilot_service.create_demand(
        session,
        actor("author"),
        title,
        form if form is not None else complete_form(title),
    )


async def qualify(session: AsyncSession, demand_id: str) -> None:
    await pilot_service.assess_quality(session, FakeRunner(), actor("demand_manager"), demand_id)
    await pilot_service.decide_demand(
        session,
        actor("demand_manager"),
        demand_id,
        HumanDecision(decision="accept", note="Synthetisch fachlich akzeptiert"),
    )


@pytest.mark.asyncio
async def test_complete_demand_through_confirmed_export(session: AsyncSession) -> None:
    created = await create_demand(session)
    demand_id = created["id"]
    assert created["demand_number"] == "D-00001"

    assessed = await pilot_service.assess_quality(session, FakeRunner(), actor("demand_manager"), demand_id)
    assert assessed["status"] == "In Prüfung"
    accepted = await pilot_service.decide_demand(
        session,
        actor("demand_manager"),
        demand_id,
        HumanDecision(decision="accept", note="Qualität bestätigt"),
    )
    assert accepted["status"] == "Qualifiziert"

    suggested = await pilot_service.assess_priority(session, FakeRunner(), actor("portfolio"), demand_id)
    assert suggested["weighted_score"] == 70.0
    confirmed = await pilot_service.confirm_priority(
        session,
        actor("portfolio"),
        demand_id,
        PriorityConfirmation(note="Priorität bestätigt"),
    )
    assert confirmed["status"] == "Priorisiert"
    priority = (await session.execute(select(PriorityAssessment))).scalars().one()
    assert priority.result["strategic"]["rationale"] == "Strategie evidenz"

    exported = await pilot_service.create_export(session, actor("portfolio"), demand_id, "export-1")
    assert exported["idempotent_replay"] is False
    assert exported["payload"]["priority"]["status"] == "Bestätigt"
    json.dumps(exported["payload"])
    replay = await pilot_service.create_export(session, actor("portfolio"), demand_id, "export-1")
    assert replay["id"] == exported["id"]
    assert replay["idempotent_replay"] is True

    confirmed_export = await pilot_service.confirm_export(session, actor("portfolio"), exported["id"], "Manuell übergeben")
    assert confirmed_export["demand_status"] == "Übertragen"
    assert confirmed_export["external_transfer"] is False


@pytest.mark.asyncio
async def test_multiple_clarifications_keep_status_until_all_are_answered(session: AsyncSession) -> None:
    form = complete_form()
    form["description"] = ""
    form["problem"] = ""
    created = await create_demand(session, form)
    demand_id = created["id"]
    await pilot_service.assess_quality(session, FakeRunner(), actor("demand_manager"), demand_id)

    first = await pilot_service.create_clarification(
        session, actor("demand_manager"), demand_id, "description", "Bitte Beschreibung ergänzen", None
    )
    second = await pilot_service.create_clarification(
        session, actor("demand_manager"), demand_id, "problem", "Bitte Problem ergänzen", None
    )
    assert (await session.get(Demand, demand_id)).status == "Rückfrage offen"

    with pytest.raises(HTTPException) as error:
        await pilot_service.add_version(session, actor("author"), demand_id, complete_form())
    assert error.value.status_code == 409

    answered = await pilot_service.answer_clarification(session, actor("author"), first["id"], "Neue Beschreibung")
    assert answered["demand_status"] == "Rückfrage offen"
    answered = await pilot_service.answer_clarification(session, actor("author"), second["id"], "Neues Problem")
    assert answered["demand_status"] == "In Prüfung"
    assert answered["new_version"] == 3
    assert (await session.get(Clarification, first["id"])).status == "Beantwortet"


@pytest.mark.asyncio
async def test_critical_findings_require_explicit_human_override(session: AsyncSession) -> None:
    form = complete_form()
    form["description"] = ""
    created = await create_demand(session, form)
    demand_id = created["id"]
    await pilot_service.assess_quality(session, FakeRunner(), actor("demand_manager"), demand_id)

    with pytest.raises(HTTPException) as error:
        await pilot_service.decide_demand(
            session, actor("demand_manager"), demand_id, HumanDecision(decision="accept", note="Akzeptieren")
        )
    assert error.value.status_code == 409

    accepted = await pilot_service.decide_demand(
        session,
        actor("demand_manager"),
        demand_id,
        HumanDecision(decision="accept", note="Bewusstes Override mit fachlicher Begründung", override_findings=True),
    )
    assert accepted["status"] == "Qualifiziert"


@pytest.mark.asyncio
async def test_export_key_cannot_be_reused_for_another_demand(session: AsyncSession) -> None:
    first = await create_demand(session, title="Erster Demand")
    second = await create_demand(session, title="Zweiter Demand")
    await qualify(session, first["id"])
    await pilot_service.assess_priority(session, FakeRunner(), actor("portfolio"), first["id"])
    await pilot_service.confirm_priority(session, actor("portfolio"), first["id"], PriorityConfirmation(note="Bestätigt"))
    await pilot_service.create_export(session, actor("portfolio"), first["id"], "shared-key")

    with pytest.raises(HTTPException) as error:
        await pilot_service.create_export(session, actor("portfolio"), second["id"], "shared-key")
    assert error.value.status_code == 409


@pytest.mark.asyncio
async def test_priority_override_preserves_evidence_and_validates_scores(session: AsyncSession) -> None:
    created = await create_demand(session)
    await qualify(session, created["id"])
    await pilot_service.assess_priority(session, FakeRunner(), actor("portfolio"), created["id"])
    confirmed = await pilot_service.confirm_priority(
        session,
        actor("portfolio"),
        created["id"],
        PriorityConfirmation(scores={"strategic": 1}, note="Menschliche Korrektur"),
    )
    assert confirmed["scores"]["strategic"] == 1
    priority = (await session.execute(select(PriorityAssessment))).scalars().one()
    assert "menschlich überschrieben" in priority.result["strategic"]["rationale"]
    assert priority.result["strategic"]["evidence"] == "Strategie"

    with pytest.raises(HTTPException) as error:
        await pilot_service.assess_priority(
            session,
            FakeRunner(),
            actor("portfolio"),
            created["id"],
            {**DEFAULT_WEIGHTS, "strategic": 101.0},
        )
    assert error.value.status_code == 422


@pytest.mark.asyncio
async def test_similarity_merge_preserves_source_and_audits_both_sides(session: AsyncSession) -> None:
    left = await create_demand(session, title="Left")
    right = await create_demand(session, title="Right")
    await qualify(session, left["id"])
    await qualify(session, right["id"])
    suggestion = await pilot_service.assess_similarity(session, FakeRunner(), actor("portfolio"), left["id"], right["id"])
    result = await pilot_service.decide_similarity(
        session,
        actor("portfolio"),
        suggestion["id"],
        SimilarityDecision(decision="merge", target_demand_id=left["id"], note="Duplikat zusammenführen"),
    )
    assert result["source_demand_id"] == right["id"]
    assert (await session.get(Demand, right["id"])).status == "Zusammengeführt"
    assert (await session.get(Demand, left["id"])).status == "Qualifiziert"
    actions = (await session.execute(select(AuditEvent.action))).scalars().all()
    assert "demands_merged" in actions


@pytest.mark.asyncio
async def test_similarity_candidates_are_prefiltered_and_capped(session: AsyncSession) -> None:
    first = await create_demand(session, title="Gleicher Bedarf")
    second = await create_demand(session, title="Gleicher Bedarf")
    third = await create_demand(session, title="Völlig anderes Thema")
    for demand in (first, second, third):
        await qualify(session, demand["id"])
    suggestions = await pilot_service.assess_similarity_candidates(
        session, FakeRunner(), actor("portfolio"), max_candidates=10, threshold=0.9
    )
    assert len(suggestions) == 1
    assert {suggestions[0]["demand_id"], suggestions[0]["other_demand_id"]} == {first["id"], second["id"]}
    assert suggestions[0]["candidate_score"] == 1.0


@pytest.mark.asyncio
async def test_role_and_whitespace_guards(session: AsyncSession) -> None:
    created = await create_demand(session)
    with pytest.raises(HTTPException) as error:
        await pilot_service.assess_quality(session, FakeRunner(), actor("author"), created["id"])
    assert error.value.status_code == 403
    with pytest.raises(HTTPException) as error:
        await pilot_service.create_demand(session, actor("author"), "   ", {})
    assert error.value.status_code == 422
