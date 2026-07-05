from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from api.points.schemes import CreatePoint, UpdatePoint
from core.models.points import Points


async def get_point(id: int, session: AsyncSession) -> Points | None:
    return await session.get(Points, id)


async def get_points(session: AsyncSession) -> list[Points]:
    stmt = select(Points).order_by(Points.id)
    res = await session.execute(stmt)
    return list(res.scalars())


async def create_point(data: CreatePoint, session: AsyncSession) -> Points:
    point = Points(**data.model_dump())
    session.add(point)
    await session.commit()
    return point


async def update_point(data: UpdatePoint, point: Points, session: AsyncSession):
    for key,val in data.model_dump(exclude_unset=True).items():
        setattr(point, key, val)

    await session.commit()
    return point


async def delete_point(point: Points, session: AsyncSession):
    await session.delete(point)
