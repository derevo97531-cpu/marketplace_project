from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.sql.functions import session_user

from api.storage.dependencies import get_storage_by_id
from api.storage import crud
from api.storage.schemes import CreateStorage, UpdateStorage, GetStorage
from core.db_helper import db_helper
from core.models import Storage

router = APIRouter(prefix="/storages")


@router.get("/", response_model=list[GetStorage])
async def get_storages(session: AsyncSession = Depends(db_helper.session_dependency)):
    return await crud.get_storages(session)


@router.get("/{id}/", response_model=GetStorage)
async def get_storage(id: int, session: AsyncSession = Depends(db_helper.session_dependency)):
    return await crud.get_storage(id, session)


@router.post("/admin/", response_model=GetStorage)
async def create_storage(data: CreateStorage, session: AsyncSession = Depends(db_helper.session_dependency)):
    return await crud.create_storage(data, session)


@router.patch("/admin/{id}/", response_model=GetStorage)
async def update_storage(
        data: UpdateStorage,
        storage: Storage = Depends(get_storage_by_id),
        session: AsyncSession = Depends(db_helper.session_dependency)):
    return await crud.update_storage(
        storage=storage,
        data=data,
        session=session)


@router.delete("/admin/{id}/")
async def delete_storage(storage: Storage = Depends(get_storage_by_id),
                         session: AsyncSession = Depends(db_helper.session_dependency)):
    await crud.delete_storage(storage, session)
