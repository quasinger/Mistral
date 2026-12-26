"""Add the local CDI pilot while preserving the uploaded backend schema.

Revision ID: b7c9d2e4f6a8
Revises: 30f31a17d4b0
Create Date: 2026-12-26
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.exc import NoInspectionAvailable
from sqlalchemy.sql.schema import SchemaItem

revision: str = "b7c9d2e4f6a8"
down_revision: str | Sequence[str] | None = "30f31a17d4b0"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def _has_table(table: str) -> bool:
    try:
        return sa.inspect(op.get_bind()).has_table(table)
    except NoInspectionAvailable:
        return False


def _columns(table: str) -> set[str]:
    try:
        return {column["name"] for column in sa.inspect(op.get_bind()).get_columns(table)}
    except NoInspectionAvailable:
        return set()


def _create_table(table: str, *columns: SchemaItem) -> bool:
    if _has_table(table):
        return False
    op.create_table(table, *columns)
    return True


def _add_missing_columns(table: str, columns: list[sa.Column]) -> None:
    existing = _columns(table)
    for column in columns:
        if column.name not in existing:
            op.add_column(table, column)


def _timestamp(name: str, nullable: bool = False) -> sa.Column:
    return sa.Column(name, sa.DateTime(timezone=True), nullable=nullable)


def _json(name: str, nullable: bool = False) -> sa.Column:
    return sa.Column(name, JSONB, nullable=nullable)


def _demand_columns() -> list[sa.Column]:
    return [
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column(
            "demand_number",
            sa.Integer,
            unique=True,
            nullable=False,
            server_default=sa.text("nextval('demand_number_seq')"),
        ),
        sa.Column("title", sa.String(300), nullable=False),
        sa.Column("status", sa.String(50), nullable=False),
        _json("form_data"),
        _timestamp("created_at"),
        _timestamp("updated_at"),
    ]


def _status_history_columns() -> list[sa.Column]:
    return [
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("demand_id", sa.String(36), sa.ForeignKey("demands.id"), nullable=False),
        sa.Column("status", sa.String(50), nullable=False),
        _timestamp("changed_at"),
        sa.Column("note", sa.Text, nullable=True),
    ]


def _version_columns() -> list[SchemaItem]:
    return [
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("demand_id", sa.String(36), sa.ForeignKey("demands.id"), nullable=False),
        sa.Column("version", sa.Integer, nullable=False),
        _json("form_data"),
        sa.Column("created_by", sa.String(200), nullable=False),
        _timestamp("created_at"),
        sa.UniqueConstraint("demand_id", "version", name="uq_demand_versions_demand_version"),
    ]


def _quality_columns() -> list[sa.Column]:
    return [
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("demand_id", sa.String(36), sa.ForeignKey("demands.id"), nullable=False),
        sa.Column("version", sa.Integer, nullable=False),
        sa.Column("model_name", sa.String(200), nullable=False),
        sa.Column("prompt_version", sa.String(100), nullable=False),
        _json("result"),
        sa.Column("created_by", sa.String(200), nullable=False),
        _timestamp("created_at"),
    ]


def _clarification_columns() -> list[sa.Column]:
    return [
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("demand_id", sa.String(36), sa.ForeignKey("demands.id"), nullable=False),
        sa.Column("assessment_id", sa.Integer, sa.ForeignKey("quality_assessments.id"), nullable=True),
        sa.Column("field_name", sa.String(100), nullable=False),
        sa.Column("question", sa.Text, nullable=False),
        sa.Column("status", sa.String(30), nullable=False),
        sa.Column("answer", sa.Text, nullable=True),
        sa.Column("created_by", sa.String(200), nullable=False),
        _timestamp("created_at"),
        _timestamp("answered_at", nullable=True),
    ]


def _priority_columns() -> list[sa.Column]:
    return [
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("demand_id", sa.String(36), sa.ForeignKey("demands.id"), nullable=False),
        sa.Column("version", sa.Integer, nullable=False),
        sa.Column("model_name", sa.String(200), nullable=False),
        sa.Column("prompt_version", sa.String(100), nullable=False),
        _json("scores"),
        _json("result"),
        _json("weights"),
        sa.Column("weighted_score", sa.Float, nullable=False),
        sa.Column("summary", sa.Text, nullable=False),
        sa.Column("status", sa.String(30), nullable=False),
        sa.Column("created_by", sa.String(200), nullable=False),
        _timestamp("created_at"),
    ]


def _similarity_columns() -> list[sa.Column]:
    return [
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("demand_id", sa.String(36), sa.ForeignKey("demands.id"), nullable=False),
        sa.Column("other_demand_id", sa.String(36), sa.ForeignKey("demands.id"), nullable=False),
        sa.Column("classification", sa.String(30), nullable=False),
        sa.Column("score", sa.Float, nullable=False),
        sa.Column("rationale", sa.Text, nullable=False),
        sa.Column("evidence", sa.Text, nullable=False),
        sa.Column("model_name", sa.String(200), nullable=False),
        sa.Column("prompt_version", sa.String(100), nullable=False),
        sa.Column("status", sa.String(30), nullable=False),
        _timestamp("created_at"),
    ]


def _merge_columns() -> list[sa.Column]:
    return [
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("target_demand_id", sa.String(36), sa.ForeignKey("demands.id"), nullable=False),
        _json("source_demand_ids"),
        sa.Column("note", sa.Text, nullable=False),
        sa.Column("created_by", sa.String(200), nullable=False),
        _timestamp("created_at"),
    ]


def _export_columns() -> list[sa.Column]:
    return [
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("demand_id", sa.String(36), sa.ForeignKey("demands.id"), nullable=False),
        sa.Column("export_key", sa.String(200), unique=True, nullable=False),
        _json("payload"),
        sa.Column("status", sa.String(30), nullable=False),
        sa.Column("created_by", sa.String(200), nullable=False),
        _timestamp("created_at"),
        _timestamp("confirmed_at", nullable=True),
    ]


def _audit_columns() -> list[sa.Column]:
    return [
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("demand_id", sa.String(36), sa.ForeignKey("demands.id"), nullable=True),
        sa.Column("actor_role", sa.String(50), nullable=False),
        sa.Column("actor_id", sa.String(200), nullable=False),
        sa.Column("action", sa.String(100), nullable=False),
        _json("details"),
        _timestamp("created_at"),
    ]


def _backfill_legacy_demands() -> None:
    op.execute("UPDATE demands SET status = 'Erfasst' WHERE status = 'Entwurf' OR status IS NULL")
    op.execute("UPDATE demands SET title = 'Ohne Titel' WHERE title IS NULL")
    op.execute("UPDATE demands SET form_data = '{}'::jsonb WHERE form_data IS NULL")
    op.execute("UPDATE demands SET created_at = NOW() WHERE created_at IS NULL")
    op.execute("UPDATE demands SET updated_at = NOW() WHERE updated_at IS NULL")
    op.execute("UPDATE demands SET demand_number = nextval('demand_number_seq') WHERE demand_number IS NULL")
    op.execute("ALTER TABLE demands ALTER COLUMN demand_number SET DEFAULT nextval('demand_number_seq')")
    op.execute("ALTER SEQUENCE demand_number_seq OWNED BY demands.demand_number")


def _backfill_legacy_clarifications() -> None:
    op.execute("UPDATE clarifications SET status = 'Offen' WHERE status IS NULL")
    op.execute("UPDATE clarifications SET created_by = 'legacy-migration' WHERE created_by IS NULL")
    op.execute("UPDATE clarifications SET created_at = NOW() WHERE created_at IS NULL")


def upgrade() -> None:
    op.execute("CREATE SEQUENCE IF NOT EXISTS demand_number_seq")
    demands_created = _create_table("demands", *_demand_columns())
    if not demands_created:
        _add_missing_columns(
            "demands",
            [
                sa.Column("demand_number", sa.Integer, nullable=True),
                sa.Column("title", sa.String(300), nullable=True),
                sa.Column("status", sa.String(50), nullable=True),
                sa.Column("form_data", JSONB, nullable=True),
                _timestamp("created_at", nullable=True),
                _timestamp("updated_at", nullable=True),
            ],
        )
    _backfill_legacy_demands()

    status_created = _create_table("status_history", *_status_history_columns())
    if not status_created:
        _add_missing_columns(
            "status_history",
            [
                sa.Column("demand_id", sa.String(36), nullable=True),
                sa.Column("status", sa.String(50), nullable=True),
                _timestamp("changed_at", nullable=True),
                sa.Column("note", sa.Text, nullable=True),
            ],
        )

    versions_created = _create_table("demand_versions", *_version_columns())
    if not versions_created:
        _add_missing_columns("demand_versions", [_json("form_data", nullable=True), _timestamp("created_at", nullable=True)])

    quality_created = _create_table("quality_assessments", *_quality_columns())
    if not quality_created:
        _add_missing_columns("quality_assessments", [_json("result", nullable=True), _timestamp("created_at", nullable=True)])

    clarifications_created = _create_table("clarifications", *_clarification_columns())
    if not clarifications_created:
        _add_missing_columns(
            "clarifications",
            [
                sa.Column("assessment_id", sa.Integer, nullable=True),
                sa.Column("answer", sa.Text, nullable=True),
                sa.Column("created_by", sa.String(200), nullable=True),
                _timestamp("answered_at", nullable=True),
            ],
        )
    _backfill_legacy_clarifications()

    priority_created = _create_table("priority_assessments", *_priority_columns())
    if not priority_created:
        _add_missing_columns(
            "priority_assessments",
            [_json("scores", nullable=True), _json("result", nullable=True), _json("weights", nullable=True), _timestamp("created_at", nullable=True)],
        )

    _create_table("similarity_suggestions", *_similarity_columns())
    _create_table("merge_groups", *_merge_columns())
    _create_table("factory_exports", *_export_columns())
    _create_table("audit_events", *_audit_columns())

    op.execute("CREATE UNIQUE INDEX IF NOT EXISTS uq_demands_demand_number ON demands(demand_number)")
    op.execute("CREATE INDEX IF NOT EXISTS ix_status_history_demand_id ON status_history(demand_id)")
    op.execute("CREATE INDEX IF NOT EXISTS ix_demand_versions_demand_id ON demand_versions(demand_id)")
    op.execute("CREATE INDEX IF NOT EXISTS ix_quality_assessments_demand_id ON quality_assessments(demand_id)")
    op.execute("CREATE INDEX IF NOT EXISTS ix_clarifications_demand_id ON clarifications(demand_id)")
    op.execute("CREATE INDEX IF NOT EXISTS ix_priority_assessments_demand_id ON priority_assessments(demand_id)")
    op.execute("CREATE INDEX IF NOT EXISTS ix_similarity_suggestions_demand_id ON similarity_suggestions(demand_id)")
    op.execute("CREATE INDEX IF NOT EXISTS ix_similarity_suggestions_other_demand_id ON similarity_suggestions(other_demand_id)")
    op.execute("CREATE INDEX IF NOT EXISTS ix_factory_exports_demand_id ON factory_exports(demand_id)")
    op.execute("CREATE INDEX IF NOT EXISTS ix_audit_events_demand_id ON audit_events(demand_id)")


def downgrade() -> None:
    op.execute("ALTER TABLE clarifications DROP CONSTRAINT IF EXISTS clarifications_assessment_id_fkey")
    op.execute("DROP TABLE IF EXISTS audit_events")
    op.execute("DROP TABLE IF EXISTS factory_exports")
    op.execute("DROP TABLE IF EXISTS merge_groups")
    op.execute("DROP TABLE IF EXISTS similarity_suggestions")
    op.execute("DROP TABLE IF EXISTS priority_assessments")
    op.execute("DROP TABLE IF EXISTS demand_versions")
    op.execute("DROP TABLE IF EXISTS quality_assessments")
