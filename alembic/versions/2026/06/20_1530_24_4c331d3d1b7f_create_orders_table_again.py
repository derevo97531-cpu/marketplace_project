"""create orders table again

Revision ID: 4c331d3d1b7f
Revises: 54c66eee4512
Create Date: 2026-06-20 15:30:24.563945

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import ENUM


# revision identifiers, used by Alembic.
revision: str = '4c331d3d1b7f'
down_revision: Union[str, Sequence[str], None] = '54c66eee4512'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    # Создаём таблицу orders без создания ENUM типов
    op.create_table('orders',
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('point_id', sa.Integer(), nullable=False),

        # Используем существующие ENUM типы (не создаём новые)
        sa.Column('status', ENUM('PENDING', 'PAID', 'PROCESSING', 'SHIPPED', 'READY_FOR_PICKUP', 'COMPLETED', 'CANCELLED', name='ordersstatus', create_type=False), nullable=False),
        sa.Column('payment_method', ENUM('IMMEDIATELY', 'ON_RECEIPT', name='orderpayment', create_type=False), nullable=False),

        sa.Column('price', sa.Integer(), nullable=False),
        sa.Column('image_url', sa.String(), nullable=False),
        sa.Column('quantity', sa.Integer(), nullable=False),
        sa.Column('expected_at', sa.Date(), nullable=False),
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),

        sa.ForeignKeyConstraint(['point_id'], ['points.id'], ),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_table('orders')