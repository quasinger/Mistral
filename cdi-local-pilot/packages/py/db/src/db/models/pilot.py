from datetime import datetime, timezone
from typing import Any

from sqlalchemy import JSON, Column, DateTime, Float, Integer, Sequence, String, Text, UniqueConstraint, text
from sqlalchemy.dialects.postgresql import JSONB
from sqlmodel import Field, SQLModel


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def json_type() -> JSON:
    return JSON().with_variant(JSONB(), "postgresql")


class Demand(SQLModel, table=True):
    __tablename__ = "demands"

    id: str = Field(primary_key=True, max_length=36)
    demand_number: int | None = Field(
        default=None,
        sa_column=Column(
            Integer,
            Sequence("demand_number_seq"),
            unique=True,
            nullable=False,
            server_default=text("nextval('demand_number_seq')"),
        ),
    )
    title: str = Field(max_length=300, nullable=False)
    status: str = Field(default="Erfasst", max_length=50, nullable=False)
    form_data: dict[str, Any] = Field(default_factory=dict, sa_column=Column(json_type(), nullable=False))
    created_at: datetime = Field(default_factory=utcnow, sa_column=Column(DateTime(timezone=True), nullable=False))
    updated_at: datetime = Field(default_factory=utcnow, sa_column=Column(DateTime(timezone=True), nullable=False))


class StatusHistory(SQLModel, table=True):
    __tablename__ = "status_history"

    id: int | None = Field(default=None, primary_key=True)
    demand_id: str = Field(foreign_key="demands.id", index=True, nullable=False)
    status: str = Field(max_length=50, nullable=False)
    changed_at: datetime = Field(default_factory=utcnow, sa_column=Column(DateTime(timezone=True), nullable=False))
    note: str | None = Field(default=None, sa_column=Column(Text, nullable=True))


class DemandVersion(SQLModel, table=True):
    __tablename__ = "demand_versions"
    __table_args__ = (UniqueConstraint("demand_id", "version", name="uq_demand_versions_demand_version"),)

    id: int | None = Field(default=None, primary_key=True)
    demand_id: str = Field(foreign_key="demands.id", index=True, nullable=False)
    version: int = Field(nullable=False)
    form_data: dict[str, Any] = Field(default_factory=dict, sa_column=Column(json_type(), nullable=False))
    created_by: str = Field(max_length=200, nullable=False)
    created_at: datetime = Field(default_factory=utcnow, sa_column=Column(DateTime(timezone=True), nullable=False))


class QualityAssessment(SQLModel, table=True):
    __tablename__ = "quality_assessments"

    id: int | None = Field(default=None, primary_key=True)
    demand_id: str = Field(foreign_key="demands.id", index=True, nullable=False)
    version: int = Field(nullable=False)
    model_name: str = Field(max_length=200, nullable=False)
    prompt_version: str = Field(max_length=100, nullable=False)
    result: dict[str, Any] = Field(default_factory=dict, sa_column=Column(json_type(), nullable=False))
    created_by: str = Field(max_length=200, nullable=False)
    created_at: datetime = Field(default_factory=utcnow, sa_column=Column(DateTime(timezone=True), nullable=False))


class Clarification(SQLModel, table=True):
    __tablename__ = "clarifications"

    id: int | None = Field(default=None, primary_key=True)
    demand_id: str = Field(foreign_key="demands.id", index=True, nullable=False)
    assessment_id: int | None = Field(default=None, foreign_key="quality_assessments.id", nullable=True)
    field_name: str = Field(max_length=100, nullable=False)
    question: str = Field(sa_column=Column(Text, nullable=False))
    status: str = Field(default="Offen", max_length=30, nullable=False)
    answer: str | None = Field(default=None, sa_column=Column(Text, nullable=True))
    created_by: str = Field(default="local-demo", max_length=200, nullable=False)
    created_at: datetime = Field(default_factory=utcnow, sa_column=Column(DateTime(timezone=True), nullable=False))
    answered_at: datetime | None = Field(default=None, sa_column=Column(DateTime(timezone=True), nullable=True))


class PriorityAssessment(SQLModel, table=True):
    __tablename__ = "priority_assessments"

    id: int | None = Field(default=None, primary_key=True)
    demand_id: str = Field(foreign_key="demands.id", index=True, nullable=False)
    version: int = Field(nullable=False)
    model_name: str = Field(max_length=200, nullable=False)
    prompt_version: str = Field(max_length=100, nullable=False)
    scores: dict[str, Any] = Field(default_factory=dict, sa_column=Column(json_type(), nullable=False))
    result: dict[str, Any] = Field(default_factory=dict, sa_column=Column(json_type(), nullable=False))
    weights: dict[str, float] = Field(default_factory=dict, sa_column=Column(json_type(), nullable=False))
    weighted_score: float = Field(sa_column=Column(Float, nullable=False))
    summary: str = Field(sa_column=Column(Text, nullable=False))
    status: str = Field(default="Vorschlag", max_length=30, nullable=False)
    created_by: str = Field(max_length=200, nullable=False)
    created_at: datetime = Field(default_factory=utcnow, sa_column=Column(DateTime(timezone=True), nullable=False))


class SimilaritySuggestion(SQLModel, table=True):
    __tablename__ = "similarity_suggestions"

    id: int | None = Field(default=None, primary_key=True)
    demand_id: str = Field(foreign_key="demands.id", index=True, nullable=False)
    other_demand_id: str = Field(foreign_key="demands.id", index=True, nullable=False)
    classification: str = Field(max_length=30, nullable=False)
    score: float = Field(sa_column=Column(Float, nullable=False))
    rationale: str = Field(sa_column=Column(Text, nullable=False))
    evidence: str = Field(default="", sa_column=Column(Text, nullable=False))
    model_name: str = Field(max_length=200, nullable=False)
    prompt_version: str = Field(max_length=100, nullable=False)
    status: str = Field(default="Vorschlag", max_length=30, nullable=False)
    created_at: datetime = Field(default_factory=utcnow, sa_column=Column(DateTime(timezone=True), nullable=False))


class MergeGroup(SQLModel, table=True):
    __tablename__ = "merge_groups"

    id: int | None = Field(default=None, primary_key=True)
    target_demand_id: str = Field(foreign_key="demands.id", nullable=False)
    source_demand_ids: list[str] = Field(default_factory=list, sa_column=Column(json_type(), nullable=False))
    note: str = Field(sa_column=Column(Text, nullable=False))
    created_by: str = Field(max_length=200, nullable=False)
    created_at: datetime = Field(default_factory=utcnow, sa_column=Column(DateTime(timezone=True), nullable=False))


class FactoryExport(SQLModel, table=True):
    __tablename__ = "factory_exports"

    id: int | None = Field(default=None, primary_key=True)
    demand_id: str = Field(foreign_key="demands.id", index=True, nullable=False)
    export_key: str = Field(unique=True, max_length=200, nullable=False)
    payload: dict[str, Any] = Field(default_factory=dict, sa_column=Column(json_type(), nullable=False))
    status: str = Field(default="Erstellt", max_length=30, nullable=False)
    created_by: str = Field(max_length=200, nullable=False)
    created_at: datetime = Field(default_factory=utcnow, sa_column=Column(DateTime(timezone=True), nullable=False))
    confirmed_at: datetime | None = Field(default=None, sa_column=Column(DateTime(timezone=True), nullable=True))


class AuditEvent(SQLModel, table=True):
    __tablename__ = "audit_events"

    id: int | None = Field(default=None, primary_key=True)
    demand_id: str | None = Field(default=None, foreign_key="demands.id", index=True, nullable=True)
    actor_role: str = Field(max_length=50, nullable=False)
    actor_id: str = Field(max_length=200, nullable=False)
    action: str = Field(max_length=100, nullable=False)
    details: dict[str, Any] = Field(default_factory=dict, sa_column=Column(json_type(), nullable=False))
    created_at: datetime = Field(default_factory=utcnow, sa_column=Column(DateTime(timezone=True), nullable=False))
