import pytest
from cdi_pilot.schemas import PriorityInput, QualityInput, SimilarityInput
from worker.workflows import pilot


@pytest.mark.asyncio
async def test_quality_activity_uses_structured_mistral_boundary(monkeypatch: pytest.MonkeyPatch) -> None:
    captured = {}

    async def fake_parse(model_class, request):
        captured["model_class"] = model_class
        captured["request"] = request
        return model_class(
            summary="Geprüfte synthetische Angaben",
            findings=[],
            completeness="complete",
            plausibility="plausible",
        )

    monkeypatch.setattr(pilot, "chat_parse_to_model", fake_parse)
    result = await pilot.assess_quality_activity(
        QualityInput(demand_id="demo", version=1, form_data={"title": "Demo"}, deterministic=[])
    )
    assert result.completeness == "complete"
    assert captured["model_class"] is pilot.QualityResult
    assert captured["request"].model == pilot.pilot_env.cdi_model
    assert "Demo" in captured["request"].messages[1].content


@pytest.mark.asyncio
async def test_priority_and_similarity_activities_validate_result_models(monkeypatch: pytest.MonkeyPatch) -> None:
    async def fake_parse(model_class, request):
        if model_class is pilot.PriorityResult:
            criterion = {"score": 3, "rationale": "Synthetisch", "evidence": "Angabe"}
            return model_class(
                strategic=criterion,
                urgency=criterion,
                benefit=criterion,
                risk=criterion,
                feasibility=criterion,
                summary="Priorität",
            )
        return model_class(
            classification="related",
            score=0.4,
            rationale="Gemeinsames Thema",
            evidence="Titel",
            recommended_action="review",
        )

    monkeypatch.setattr(pilot, "chat_parse_to_model", fake_parse)
    priority = await pilot.assess_priority_activity(
        PriorityInput(demand_id="demo", version=1, form_data={}, weights={"strategic": 30, "urgency": 25, "benefit": 20, "risk": 15, "feasibility": 10})
    )
    assert priority.strategic.score == 3
    similarity = await pilot.assess_similarity_activity(
        SimilarityInput(
            left=QualityInput(demand_id="left", version=1, form_data={"title": "Left"}),
            right=QualityInput(demand_id="right", version=1, form_data={"title": "Right"}),
        )
    )
    assert similarity.classification == "related"


def test_all_three_workflows_are_registered() -> None:
    import mistralai.workflows as workflows

    names = {
        workflows.get_workflow_definition(workflow_class).name
        for workflow_class in (pilot.QualityWorkflow, pilot.PriorityWorkflow, pilot.SimilarityWorkflow)
    }
    assert names == {"cdi_quality", "cdi_priority", "cdi_similarity"}
