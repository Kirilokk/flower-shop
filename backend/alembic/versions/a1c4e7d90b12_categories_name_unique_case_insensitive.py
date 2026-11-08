"""make categories name unique case-insensitively

Revision ID: a1c4e7d90b12
Revises: 2f9624741cb8
Create Date: 2026-11-08 12:00:00.000000

"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "a1c4e7d90b12"
down_revision: str | Sequence[str] | None = "2f9624741cb8"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Upgrade schema."""
    # Впаде з UniqueViolation, якщо в БД вже є "Троянди" і "троянди" — тоді спершу злити їх вручну
    op.drop_constraint("uq_categories_name", "categories", type_="unique")
    op.create_index("uq_categories_name_lower", "categories", [sa.text("lower(name)")], unique=True)


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_index("uq_categories_name_lower", table_name="categories")
    op.create_unique_constraint("uq_categories_name", "categories", ["name"])
