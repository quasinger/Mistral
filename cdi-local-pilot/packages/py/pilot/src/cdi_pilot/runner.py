from typing import Protocol

from . import ai
from .schemas import PriorityInput, PriorityResult, QualityInput, QualityResult, SimilarityInput, SimilarityResult


class PilotRunner(Protocol):
    async def quality(self, input_data: QualityInput, deterministic: list[dict]) -> QualityResult: ...

    async def priority(self, input_data: PriorityInput) -> PriorityResult: ...

    async def similarity(self, input_data: SimilarityInput) -> SimilarityResult: ...


class InlinePilotRunner:
    async def quality(self, input_data: QualityInput, deterministic: list[dict]) -> QualityResult:
        payload = input_data.model_copy(update={"deterministic": deterministic})
        return await ai.assess_quality(payload, deterministic)

    async def priority(self, input_data: PriorityInput) -> PriorityResult:
        return await ai.assess_priority(input_data)

    async def similarity(self, input_data: SimilarityInput) -> SimilarityResult:
        return await ai.assess_similarity(input_data)
