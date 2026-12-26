from cdi_pilot.prompts import SYSTEM_PROMPT, priority_user_prompt, quality_user_prompt, similarity_user_prompt
from cdi_pilot.schemas import PriorityInput, PriorityResult, QualityInput, QualityResult, SimilarityInput, SimilarityResult
from env.pilot import env as pilot_env
from mistralai.workflows import activity, workflow
from mistralai.workflows.plugins.mistralai import ChatCompletionRequest, chat_parse_to_model


def _request(user_prompt: str) -> ChatCompletionRequest:
    return ChatCompletionRequest(
        model=pilot_env.cdi_model,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_prompt},
        ],
        temperature=0.1,
    )


@activity(retry_policy_max_attempts=3)
async def assess_quality_activity(input_data: QualityInput) -> QualityResult:
    return await chat_parse_to_model(
        QualityResult,
        _request(quality_user_prompt(input_data.form_data, input_data.deterministic)),
    )


@activity(retry_policy_max_attempts=3)
async def assess_priority_activity(input_data: PriorityInput) -> PriorityResult:
    return await chat_parse_to_model(
        PriorityResult,
        _request(priority_user_prompt(input_data.form_data, input_data.weights)),
    )


@activity(retry_policy_max_attempts=3)
async def assess_similarity_activity(input_data: SimilarityInput) -> SimilarityResult:
    return await chat_parse_to_model(
        SimilarityResult,
        _request(similarity_user_prompt(input_data.left.form_data, input_data.right.form_data)),
    )


@workflow.define(name="cdi_quality")
class QualityWorkflow:
    @workflow.entrypoint
    async def run(self, input_data: QualityInput) -> QualityResult:
        return await assess_quality_activity(input_data)


@workflow.define(name="cdi_priority")
class PriorityWorkflow:
    @workflow.entrypoint
    async def run(self, input_data: PriorityInput) -> PriorityResult:
        return await assess_priority_activity(input_data)


@workflow.define(name="cdi_similarity")
class SimilarityWorkflow:
    @workflow.entrypoint
    async def run(self, input_data: SimilarityInput) -> SimilarityResult:
        return await assess_similarity_activity(input_data)
