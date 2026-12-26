import math
from datetime import date
from typing import Any

from .schemas import Finding, PriorityResult

DEFAULT_WEIGHTS = {
    "strategic": 30.0,
    "urgency": 25.0,
    "benefit": 20.0,
    "risk": 15.0,
    "feasibility": 10.0,
}

REQUIRED_FIELDS = {
    "title": "Titel des Vorhabens",
    "description": "Kurzbeschreibung",
    "owner": "Demand Owner / Erfasser",
    "organisation": "Organisationseinheit",
    "contact": "Fachlicher Ansprechpartner",
    "demandType": "Art des Vorhabens",
    "problem": "Problemstellung",
    "affected": "Betroffene",
    "outcome": "Erwartetes Ergebnis",
    "success": "Erfolgskriterium",
    "benefitDescription": "Erwarteter Nutzen",
    "strategicObjective": "Strategischer Bezug",
    "scope": "Veränderungsumfang",
    "size": "Größenindikation",
    "budget": "Budgetmittel",
}

STATUS_TRANSITIONS = {
    "Erfasst": {"In Prüfung", "Abgelehnt"},
    "In Prüfung": {"Rückfrage offen", "Qualifiziert", "Abgelehnt", "Zurückgestellt"},
    "Rückfrage offen": {"In Prüfung"},
    "Qualifiziert": {"In Prüfung", "Priorisiert", "Zusammengeführt", "Abgelehnt", "Zurückgestellt"},
    "Priorisiert": {"In Prüfung", "Übergabe bereit", "Zusammengeführt", "Zurückgestellt"},
    "Übergabe bereit": {"In Prüfung", "Übertragen", "Zusammengeführt", "Zurückgestellt"},
    "Übertragen": set(),
    "Abgelehnt": {"Erfasst"},
    "Zurückgestellt": {"In Prüfung", "Qualifiziert"},
    "Zusammengeführt": set(),
}


def _empty(value: Any) -> bool:
    return value is None or (isinstance(value, str) and not value.strip()) or value == []


def deterministic_findings(form_data: dict[str, Any]) -> list[Finding]:
    findings: list[Finding] = []
    for field, label in REQUIRED_FIELDS.items():
        if _empty(form_data.get(field)):
            findings.append(
                Finding(
                    field=field,
                    severity="critical",
                    code="required_missing",
                    message=f"Pflichtangabe fehlt: {label}",
                    suggested_question=f"Bitte ergänzen Sie die Angabe „{label}“.",
                )
            )
    if form_data.get("confirmation") is not True:
        findings.append(
            Finding(
                field="confirmation",
                severity="critical",
                code="confirmation_missing",
                message="Die Bestätigung der Angaben fehlt.",
                suggested_question="Bitte bestätigen Sie die Angaben nach Ihrem Kenntnisstand.",
            )
        )
    if form_data.get("quantified") in {"Ja", "Teilweise"} and _empty(form_data.get("benefitCalculation")):
        findings.append(
            Finding(
                field="benefitCalculation",
                severity="warning",
                code="calculation_missing",
                message="Die Herleitung des quantifizierten Nutzens fehlt.",
                suggested_question="Wie setzt sich der Nutzen aus Mengen, Zeiten, Kostensätzen und Annahmen zusammen?",
            )
        )
    if form_data.get("budget") in {"Ja", "Teilweise"}:
        try:
            amount = float(form_data.get("budgetAmount", 0))
        except (TypeError, ValueError):
            amount = 0
        if amount <= 0:
            findings.append(
                Finding(
                    field="budgetAmount",
                    severity="warning",
                    code="budget_invalid",
                    message="Bei vorgesehenen Budgetmitteln fehlt ein positiver Betrag.",
                    suggested_question="Welcher positive Budgetbetrag ist in Euro oder Personentagen vorgesehen?",
                )
            )
    start = form_data.get("desiredStartDate")
    deadline = form_data.get("deadlineDate")
    if start and deadline:
        try:
            if date.fromisoformat(str(deadline)) < date.fromisoformat(str(start)):
                findings.append(
                    Finding(
                        field="deadlineDate",
                        severity="critical",
                        code="date_contradiction",
                        message="Die Frist liegt vor dem gewünschten Startdatum.",
                        evidence=f"Start: {start}; Frist: {deadline}",
                        suggested_question="Welches Start- und welches Fristdatum ist fachlich korrekt?",
                    )
                )
        except ValueError:
            findings.append(
                Finding(
                    field="deadlineDate",
                    severity="warning",
                    code="date_invalid",
                    message="Start- oder Fristdatum ist nicht als ISO-Datum lesbar.",
                    suggested_question="Bitte geben Sie Start- und Fristdatum im Format JJJJ-MM-TT an.",
                )
            )
    return findings


def validate_transition(current: str, next_status: str) -> None:
    if next_status not in STATUS_TRANSITIONS.get(current, set()):
        raise ValueError(f"Statusübergang von „{current}“ nach „{next_status}“ ist nicht zulässig")


def validate_priority_weights(weights: dict[str, float] | None = None) -> dict[str, float]:
    selected = DEFAULT_WEIGHTS if weights is None else weights
    if set(selected) != set(DEFAULT_WEIGHTS):
        raise ValueError("Die Gewichtung muss genau die fünf festgelegten Kriterien enthalten")
    if any(not math.isfinite(weight) or weight < 0 for weight in selected.values()) or abs(sum(selected.values()) - 100) > 0.001:
        raise ValueError("Die Gewichtung muss endlich, nicht negativ und insgesamt 100 % sein")
    return dict(selected)


def compute_priority_score(result: PriorityResult, weights: dict[str, float] | None = None) -> float:
    selected = validate_priority_weights(weights)
    scores = {
        "strategic": result.strategic.score,
        "urgency": result.urgency.score,
        "benefit": result.benefit.score,
        "risk": result.risk.score,
        "feasibility": result.feasibility.score,
    }
    return round(sum(scores[key] * selected[key] / 5 for key in scores), 2)


def priority_scores(result: PriorityResult) -> dict[str, int]:
    return {
        "strategic": result.strategic.score,
        "urgency": result.urgency.score,
        "benefit": result.benefit.score,
        "risk": result.risk.score,
        "feasibility": result.feasibility.score,
    }


def override_priority_scores(result: PriorityResult, overrides: dict[str, int]) -> PriorityResult:
    if set(overrides) - set(DEFAULT_WEIGHTS):
        raise ValueError("Unbekanntes Priorisierungskriterium")
    values = priority_scores(result)
    values.update(overrides)
    if any(score < 0 or score > 5 for score in values.values()):
        raise ValueError("Scores müssen zwischen 0 und 5 liegen")
    data = result.model_dump()
    for key, score in overrides.items():
        data[key]["score"] = score
        data[key]["rationale"] = data[key]["rationale"] + " [menschlich überschrieben]"
    return PriorityResult.model_validate(data)
