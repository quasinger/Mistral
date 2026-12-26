import json
from typing import Any, TypeVar

from cdi_pilot.runner import InlinePilotRunner, PilotRunner
from cdi_pilot.schemas import PriorityInput, PriorityResult, QualityInput, QualityResult, SimilarityInput, SimilarityResult
from env.pilot import env as pilot_env
from env.workflows import env as workflows_env
from mistralai_capabilities.workflows.client import get_client
from pydantic import BaseModel

ModelT = TypeVar("ModelT", bound=BaseModel)


def _result(value: Any, model_class: type[ModelT]) -> ModelT:
    if hasattr(value, "model_dump"):
        value = value.model_dump()
    if isinstance(value, str):
        value = json.loads(value)
    if isinstance(value, dict) and set(value) == {"result"}:
        value = value["result"]
    return model_class.model_validate(value)


class DurablePilotRunner:
    async def _execute(self, workflow_name: str, input_data: Any, model_class: type[ModelT]) -> ModelT:
        response = await (await get_client()).workflows.execute_workflow_async(
            workflow_identifier=workflow_name,
            input=input_data.model_dump(mode="json"),
            wait_for_result=True,
            timeout_seconds=pilot_env.cdi_workflow_timeout_seconds,
            deployment_name=workflows_env.deployment_name,
        )
        return _result(getattr(response, "result", None), model_class)

    async def quality(self, input_data: QualityInput, deterministic: list[dict]) -> QualityResult:
        payload = input_data.model_copy(update={"deterministic": deterministic})
        return await self._execute("cdi_quality", payload, QualityResult)

    async def priority(self, input_data: PriorityInput) -> PriorityResult:
        return await self._execute("cdi_priority", input_data, PriorityResult)

    async def similarity(self, input_data: SimilarityInput) -> SimilarityResult:
        return await self._execute("cdi_similarity", input_data, SimilarityResult)


def build_runner() -> PilotRunner:
    if pilot_env.cdi_runner == "inline":
        return InlinePilotRunner()
    return DurablePilotRunner()
