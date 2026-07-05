from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from api.deferred.schemes import CreateDeferred, UpdateDeferred
from core.models import Users, Deferred


async def get_deferred(id: int, session: AsyncSession) -> Deferred | None:
    return await session.get(Deferred, id)


async def get_deferred_by_user(user_id: int, session: AsyncSession) -> list[Deferred]:
    stmt = select(Deferred).where(Deferred.user_id == user_id).order_by(Deferred.created_at)
    res = await session.execute(stmt)
    return list(res.scalars())


async def get_deferred_item(user_id: int, product_id: int, session: AsyncSession) -> Deferred | None:
    stmt = select(Deferred).where(Deferred.user_id == user_id, Deferred.product_id == product_id)
    res = await session.execute(stmt)
    return res.scalars().one_or_none()


async def get_all_deferred(session: AsyncSession) -> list[Deferred]:
    stmt = select(Deferred).order_by(Deferred.updated_at)
    deferred = await session.execute(stmt)
    return list(deferred.scalars())


async def create_deferred(user_id: int, data: CreateDeferred, session: AsyncSession) -> Deferred:
    deferred = Deferred(user_id=user_id, **data.model_dump())
    session.add(deferred)
    await session.commit()
    return deferred


async def update_deferred(deferred: Deferred, data: UpdateDeferred, session: AsyncSession) -> Deferred:
    for key, val in data.model_dump(exclude_unset=True).items():
        setattr(deferred, key, val)
    await session.commit()
    return deferred


async def delete_deferred(deferred: Deferred, session: AsyncSession):
    await session.delete(deferred)
