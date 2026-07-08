from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from api.orders.schemes import CreateOrder, UpdateOrderClient
from core.models import Orders


async def get_order(id: int, session: AsyncSession) -> Orders | None:
    return await session.get(Orders, id)


async def get_orders_by_user_id(session: AsyncSession) -> list[Orders]:
    stmt = select(Orders).order_by(Orders.updated_at)
    orders = await session.execute(stmt)
    return list(orders.scalars())


async def create_order(user_id: int, data: CreateOrder, session: AsyncSession) -> Orders:
    order = Orders(user_id=user_id, **data.model_dump())
    session.add(order)
    await session.commit()
    return order


async def update_order(order: Orders, data: UpdateOrderClient, session: AsyncSession) -> Orders:
    for key, val in data.model_dump(exclude_unset=True).items():
        setattr(order, key, val)
    await session.commit()
    return order


async def delete_order(order: Orders, session: AsyncSession):
    await session.delete(order)


async def get_orders_by_user(user_id: int, session: AsyncSession) -> list[Orders]:
    stmt = select(Orders).where(Orders.user_id == user_id).order_by(Orders.updated_at)
    orders = await session.execute(stmt)
    return list(orders.scalars())
