from fastapi import APIRouter, Depends
from redis.asyncio.observability.recorder import record_connection_create_time
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.sql.functions import session_user

from api.category import crud
from api.category.schemes import CreateCategory, UpdateCategory, GetCategory
from core.db_helper import db_helper
from core.models import Categories
from .dependencies import get_category_by_id

router = APIRouter(prefix="/category")


@router.get("/", response_model=list[GetCategory])
async def get_categories(session: AsyncSession = Depends(db_helper.session_dependency)):
    return await crud.get_categories(session)


@router.get("/{id}/", response_model=GetCategory)
async def get_category(id: int, session: AsyncSession = Depends(db_helper.session_dependency)):
    return await crud.get_category(id, session)


@router.post("/admin/", response_model=GetCategory)
async def create_category(data: CreateCategory, session: AsyncSession = Depends(db_helper.session_dependency)):
    return await crud.create_category(data, session)


@router.patch("/admin/{id}/", response_model=GetCategory)
async def update_category(data: UpdateCategory,
                          category: Categories = Depends(get_category_by_id),
                          session = Depends(db_helper.session_dependency)):
    return await crud.update_category(data, category, session)


@router.delete("/admin/{id}/")
async def delete_category(category: Categories = Depends(get_category_by_id), session: AsyncSession = Depends(db_helper.session_dependency)):
    return await crud.delete_category(category, session)
