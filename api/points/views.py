from fastapi import APIRouter, Depends
from redis.asyncio.observability.recorder import record_connection_create_time
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.sql.functions import session_user

from api.points import crud
from api.points.schemes import CreatePoint, UpdatePoint
from api.points.schemes import GetPoint
from core.db_helper import db_helper
from core.models import Points
from .dependencies import get_point_by_id

router = APIRouter(prefix="/point")


@router.get("/admin/", response_model=list[GetPoint])
async def get_points(session: AsyncSession = Depends(db_helper.session_dependency)):
    return await crud.get_points(session)


@router.get("/admin/{id}/", response_model=GetPoint)
async def get_point(id: int, session: AsyncSession = Depends(db_helper.session_dependency)):
    return await crud.get_point(id, session)


@router.post("/admin/", response_model=GetPoint)
async def create_point(data: CreatePoint, session: AsyncSession = Depends(db_helper.session_dependency)):
    return await crud.create_point(data, session)


@router.patch("/admin/{id}/", response_model=GetPoint)
async def update_point(data: UpdatePoint,
                          point: Points = Depends(get_point_by_id),
                          session = Depends(db_helper.session_dependency)):
    return await crud.update_point(data, point, session)


@router.delete("/admin/{id}/")
async def delete_point(point: Points = Depends(get_point_by_id), session: AsyncSession = Depends(db_helper.session_dependency)):
    return await crud.delete_point(point, session)
