from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from api.deliveries.schemes import CreateDelivery, UpdateDelivery
from core.models import  Deliveries


async def get_delivery(id: int, session: AsyncSession) -> Deliveries | None:
    return await session.get(Deliveries, id)


async def get_deliveries(session: AsyncSession) -> list[Deliveries]:
    stmt = select(Deliveries).order_by(Deliveries.updated_at)
    deliveries = await session.execute(stmt)
    return list(deliveries.scalars())


async def create_delivery(data: CreateDelivery, session: AsyncSession) -> Deliveries:
    delivery = Deliveries(**data.model_dump())
    session.add(delivery)
    await session.commit()
    return delivery


async def update_delivery(delivery: Deliveries, data: UpdateDelivery, session: AsyncSession) -> Deliveries:
    for key, val in data.model_dump(exclude_unset=True).items():
        setattr(delivery, key, val)
    await session.commit()
    return delivery


async def delete_delivery(delivery: Deliveries, session: AsyncSession):
    await session.delete(delivery)


# api/deliveries/crud.py
async def get_deliveries_by_user(user_id: int, session: AsyncSession) -> list[Deliveries]:
    stmt = select(Deliveries).where(Deliveries.user_id == user_id).order_by(Deliveries.updated_at)
    deliveries = await session.execute(stmt)
    return list(deliveries.scalars())
