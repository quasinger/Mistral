from cdi_pilot.domain import deterministic_findings
from cdi_pilot.synthetic import synthetic_demands


def test_twenty_synthetic_cases_cover_the_pilot() -> None:
    cases = synthetic_demands()
    assert len(cases) == 20
    assert len({case["case"] for case in cases}) == 20
    assert all(case["form_data"]["synthetic"] is True for case in cases)
    assert {case["case"] for case in cases} >= {
        "complete-automation",
        "incomplete-description",
        "contradictory-dates",
        "duplicate-automation",
        "subset-automation",
        "related-automation",
        "distinct-security",
    }


def test_synthetic_cases_include_expected_deterministic_findings() -> None:
    by_case = {case["case"]: case["form_data"] for case in synthetic_demands()}
    assert deterministic_findings(by_case["complete-automation"]) == []
    assert any(finding.code == "required_missing" for finding in deterministic_findings(by_case["incomplete-description"]))
    assert any(finding.code == "date_contradiction" for finding in deterministic_findings(by_case["contradictory-dates"]))
    assert any(finding.code == "budget_invalid" for finding in deterministic_findings(by_case["invalid-budget"]))
    assert any(finding.code == "confirmation_missing" for finding in deterministic_findings(by_case["incomplete-confirmation"]))
