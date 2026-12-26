from typing import Literal

from pydantic import BaseModel, Field, field_validator


class Finding(BaseModel):
    field: str = Field(min_length=1, max_length=100)
    severity: Literal["info", "warning", "critical"]
    code: str = Field(min_length=1, max_length=100)
    message: str = Field(min_length=1, max_length=2000)
    evidence: str = Field(default="", max_length=4000)
    suggested_question: str | None = Field(default=None, max_length=2000)


class QualityResult(BaseModel):
    summary: str = Field(min_length=1, max_length=4000)
    findings: list[Finding] = Field(default_factory=list, max_length=50)
    completeness: Literal["complete", "incomplete", "unclear"]
    plausibility: Literal["plausible", "implausible", "unclear"]

    @field_validator("findings")
    @classmethod
    def unique_findings(cls, findings: list[Finding]) -> list[Finding]:
        keys = [(finding.field, finding.code) for finding in findings]
        if len(keys) != len(set(keys)):
            raise ValueError("Doppelte Findings sind nicht zulässig")
        return findings


class CriterionScore(BaseModel):
    score: int = Field(ge=0, le=5)
    rationale: str = Field(min_length=1, max_length=2000)
    evidence: str = Field(default="", max_length=4000)


class PriorityResult(BaseModel):
    strategic: CriterionScore
    urgency: CriterionScore
    benefit: CriterionScore
    risk: CriterionScore
    feasibility: CriterionScore
    summary: str = Field(min_length=1, max_length=4000)


class SimilarityResult(BaseModel):
    classification: Literal["duplicate", "subset", "related", "distinct"]
    score: float = Field(ge=0, le=1)
    rationale: str = Field(min_length=1, max_length=4000)
    evidence: str = Field(default="", max_length=4000)
    recommended_action: Literal["merge", "keep_separate", "review"]


class QualityInput(BaseModel):
    demand_id: str
    version: int = Field(ge=1)
    form_data: dict
    deterministic: list[dict] = Field(default_factory=list)


class PriorityInput(BaseModel):
    demand_id: str
    version: int = Field(ge=1)
    form_data: dict
    weights: dict[str, float]


class SimilarityInput(BaseModel):
    left: QualityInput
    right: QualityInput


class ClarificationAnswer(BaseModel):
    answer: str = Field(min_length=1, max_length=10000)


class HumanDecision(BaseModel):
    decision: Literal["accept", "reject", "hold"]
    note: str = Field(min_length=1, max_length=4000)
    override_findings: bool = False


class PriorityConfirmation(BaseModel):
    scores: dict[str, int] | None = None
    note: str = Field(min_length=1, max_length=4000)


class SimilarityDecision(BaseModel):
    decision: Literal["merge", "keep_separate"]
    target_demand_id: str | None = None
    note: str = Field(min_length=1, max_length=4000)
