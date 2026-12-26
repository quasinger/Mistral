from datetime import date

import pytest
from cdi_pilot.domain import (
    DEFAULT_WEIGHTS,
    REQUIRED_FIELDS,
    compute_priority_score,
    deterministic_findings,
    override_priority_scores,
    validate_transition,
)
from cdi_pilot.schemas import CriterionScore, PriorityResult
from pydantic import ValidationError


def result(score: int = 3) -> PriorityResult:
    return PriorityResult(
        strategic=CriterionScore(score=score, rationale="Strategie"),
        urgency=CriterionScore(score=score, rationale="Dringlichkeit"),
        benefit=CriterionScore(score=score, rationale="Nutzen"),
        risk=CriterionScore(score=score, rationale="Risiko"),
        feasibility=CriterionScore(score=score, rationale="Machbarkeit"),
        summary="Synthetisches Ergebnis",
    )


def complete() -> dict:
    return {
        **{field: f"Wert für {field}" for field in REQUIRED_FIELDS},
        "confirmation": True,
        "quantified": "Nein",
        "budget": "Nein",
    }


def test_complete_synthetic_demand_has_no_deterministic_findings() -> None:
    assert deterministic_findings(complete()) == []


@pytest.mark.parametrize("field", sorted(REQUIRED_FIELDS))
def test_each_required_field_is_reported(field: str) -> None:
    form = complete()
    form[field] = "  "
    findings = deterministic_findings(form)
    assert any(finding.field == field and finding.code == "required_missing" for finding in findings)


def test_confirmation_is_required() -> None:
    form = complete()
    form["confirmation"] = False
    assert any(finding.code == "confirmation_missing" for finding in deterministic_findings(form))


def test_date_contradiction_is_critical() -> None:
    form = complete()
    form["desiredStartDate"] = "2027-05-01"
    form["deadlineDate"] = "2027-04-01"
    finding = next(finding for finding in deterministic_findings(form) if finding.code == "date_contradiction")
    assert finding.severity == "critical"


def test_invalid_date_is_warning() -> None:
    form = complete()
    form["desiredStartDate"] = "not-a-date"
    form["deadlineDate"] = "2027-04-01"
    assert any(finding.code == "date_invalid" for finding in deterministic_findings(form))


def test_quantified_benefit_needs_calculation() -> None:
    form = complete()
    form["quantified"] = "Ja"
    assert any(finding.code == "calculation_missing" for finding in deterministic_findings(form))


def test_budget_needs_positive_amount() -> None:
    form = complete()
    form["budget"] = "Ja"
    form["budgetAmount"] = "0"
    assert any(finding.code == "budget_invalid" for finding in deterministic_findings(form))


def test_weighted_score_uses_approved_weights() -> None:
    valued = result(5)
    valued.urgency.score = 4
    valued.benefit.score = 3
    valued.risk.score = 2
    valued.feasibility.score = 1
    assert compute_priority_score(valued) == 70.0
    assert compute_priority_score(result(0)) == 0.0
    assert compute_priority_score(result(5)) == 100.0


def test_weights_must_have_exact_criteria_and_sum_100() -> None:
    with pytest.raises(ValueError):
        compute_priority_score(result(), {**DEFAULT_WEIGHTS, "unknown": 1})
    with pytest.raises(ValueError):
        compute_priority_score(result(), {**DEFAULT_WEIGHTS, "strategic": 31})


def test_override_validates_score_and_marks_rationale() -> None:
    overridden = override_priority_scores(result(), {"strategic": 1})
    assert overridden.strategic.score == 1
    assert "menschlich überschrieben" in overridden.strategic.rationale
    with pytest.raises(ValueError):
        override_priority_scores(result(), {"strategic": 6})


def test_status_transition_guard() -> None:
    validate_transition("Erfasst", "In Prüfung")
    validate_transition("In Prüfung", "Rückfrage offen")
    validate_transition("Rückfrage offen", "In Prüfung")
    with pytest.raises(ValueError):
        validate_transition("Erfasst", "Qualifiziert")
    with pytest.raises(ValueError):
        validate_transition("Übertragen", "In Prüfung")


def test_scores_are_bounded_by_schema() -> None:
    with pytest.raises(ValidationError):
        CriterionScore(score=6, rationale="unzulässig")
