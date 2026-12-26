import io
from pathlib import Path

from alembic.migration import MigrationContext
from alembic.operations import Operations
from alembic.script import ScriptDirectory
from sqlalchemy.dialects import postgresql
from sqlalchemy.dialects.postgresql import JSONB

from db.models.pilot import Demand

MIGRATIONS = Path(__file__).resolve().parents[1] / "src" / "db" / "migrations"


def script() -> ScriptDirectory:
    return ScriptDirectory(str(MIGRATIONS))


def render(method: str) -> str:
    buffer = io.StringIO()
    context = MigrationContext.configure(dialect_name="postgresql", opts={"as_sql": True, "output_buffer": buffer})
    with Operations.context(context):
        for revision in script().walk_revisions():
            getattr(revision.module, method)()
    return buffer.getvalue()


def test_uploaded_revision_stamps_are_connected_to_the_pilot_revision() -> None:
    revisions = {revision.revision: revision for revision in script().walk_revisions()}
    assert {"2edbc52f5d17", "30f31a17d4b0", "b7c9d2e4f6a8"} <= set(revisions)
    assert revisions["30f31a17d4b0"].down_revision == "2edbc52f5d17"
    assert revisions["b7c9d2e4f6a8"].down_revision == "30f31a17d4b0"


def test_upgrade_is_rendered_with_idempotent_sequence_and_legacy_status_mapping() -> None:
    sql = render("upgrade")
    assert "CREATE SEQUENCE IF NOT EXISTS demand_number_seq" in sql
    assert "CREATE TABLE demands (" in sql
    assert "UPDATE demands SET status = 'Erfasst' WHERE status = 'Entwurf' OR status IS NULL" in sql
    assert "CREATE TABLE priority_assessments (" in sql


def test_downgrade_preserves_uploaded_tables() -> None:
    sql = render("downgrade")
    assert "DROP TABLE IF EXISTS demands" not in sql
    assert "DROP TABLE IF EXISTS status_history" not in sql
    assert "DROP TABLE IF EXISTS clarifications" not in sql
    assert "DROP CONSTRAINT IF EXISTS clarifications_assessment_id_fkey" in sql


def test_demand_json_uses_jsonb_on_postgresql() -> None:
    json_type = Demand.__table__.c.form_data.type
    assert isinstance(json_type.dialect_impl(postgresql.dialect()), JSONB)
