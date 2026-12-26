"""Compatibility marker for the first uploaded CDI backend revision.

Revision ID: 2edbc52f5d17
Revises:
"""

from collections.abc import Sequence

revision: str = "2edbc52f5d17"
down_revision: str | Sequence[str] | None = None
branch_labels: str | Sequence[str] | None = "legacy_cdi"
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
