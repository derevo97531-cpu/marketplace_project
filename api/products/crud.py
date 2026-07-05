from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from api.products.schemes import CreateProduct, UpdateProduct
from core.models import Users, Products


async def get_product(id: int, session: AsyncSession) -> Products | None:
    return await session.get(Products, id)


async def get_products(session: AsyncSession) -> list[Products]:
    stmt = select(Products).order_by(Products.updated_at)
    products = await session.execute(stmt)
    return list(products.scalars())


async def create_product(data: CreateProduct, session: AsyncSession) -> Products:
    product = Products(**data.model_dump())
    session.add(product)
    await session.commit()
    return product


async def update_product(product: Products, data: UpdateProduct, session: AsyncSession) -> Products:
    for key, val in data.model_dump(exclude_unset=True).items():
        setattr(product, key, val)
    await session.commit()
    return product


async def delete_product(product: Products, session: AsyncSession):
    await session.delete(product)
