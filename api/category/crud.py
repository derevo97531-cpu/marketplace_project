from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from api.category.schemes import CreateCategory, UpdateCategory
from core.models.category import Categories


async def get_category(id: int, session: AsyncSession) -> Categories | None:
    return await session.get(Categories, id)


async def get_categories(session: AsyncSession) -> list[Categories]:
    stmt = select(Categories).order_by(Categories.id)
    res = await session.execute(stmt)
    return list(res.scalars())


async def create_category(data: CreateCategory, session: AsyncSession) -> Categories:
    category = Categories(**data.model_dump())
    session.add(category)
    await session.commit()
    return category


async def update_category(data: UpdateCategory, category: Categories, session: AsyncSession):
    for key,val in data.model_dump(exclude_unset=True).items():
        setattr(category, key, val)

    await session.commit()
    return category


async def delete_category(category: Categories, session: AsyncSession):
    await session.delete(category)
