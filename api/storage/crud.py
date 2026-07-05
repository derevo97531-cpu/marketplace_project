from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from api.storage.schemes import CreateStorage, UpdateStorage
from core.models import Users, Storage


async def get_storage(id: int, session: AsyncSession) -> Storage | None:
    return await session.get(Storage, id)


async def get_storages(session: AsyncSession) -> list[Storage]:
    stmt = select(Storage).order_by(Storage.updated_at)
    storages = await session.execute(stmt)
    return list(storages.scalars())


async def create_storage(data: CreateStorage, session: AsyncSession) -> Storage:
    storage = Storage(**data.model_dump())
    session.add(storage)
    await session.commit()
    return storage


async def update_storage(storage: Storage, data: UpdateStorage, session: AsyncSession) -> Storage:
    for key, val in data.model_dump(exclude_unset=True).items():
        setattr(storage, key, val)
    await session.commit()
    return storage


async def delete_storage(storage: Storage, session: AsyncSession):
    await session.delete(storage)
