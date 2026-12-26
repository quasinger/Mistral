"""Compatibility marker for the second uploaded CDI backend revision.

Revision ID: 30f31a17d4b0
Revises: 2edbc52f5d17
"""

from collections.abc import Sequence

revision: str = "30f31a17d4b0"
down_revision: str | Sequence[str] | None = "2edbc52f5d17"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
