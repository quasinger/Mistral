from pydantic import BaseModel, Field


class DemandCreate(BaseModel):
    title: str = Field(min_length=1, max_length=300)
    form_data: dict = Field(default_factory=dict)


class VersionCreate(BaseModel):
    form_data: dict


class ClarificationCreate(BaseModel):
    field_name: str = Field(min_length=1, max_length=100)
    question: str = Field(min_length=1, max_length=4000)
    assessment_id: int | None = None


class PriorityAssessRequest(BaseModel):
    weights: dict[str, float] | None = None


class SimilarityCreate(BaseModel):
    left_demand_id: str = Field(min_length=1)
    right_demand_id: str = Field(min_length=1)


class SimilarityCandidatesRequest(BaseModel):
    max_candidates: int = Field(default=10, ge=1, le=25)
    threshold: float = Field(default=0.15, ge=0, le=1)


class ExportCreate(BaseModel):
    idempotency_key: str = Field(min_length=1, max_length=200)


class ExportConfirmation(BaseModel):
    note: str = Field(min_length=1, max_length=4000)
