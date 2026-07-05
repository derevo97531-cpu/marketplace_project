from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.sql.functions import session_user

from api.deliveries.dependencies import get_delivery_by_id
from api.deliveries import crud
from api.deliveries.schemes import CreateDelivery, UpdateDelivery, GetDelivery
from core.db_helper import db_helper
from core.models import Deliveries

router = APIRouter(prefix="/deliveries")


@router.get("/", response_model=list[GetDelivery])
async def get_deliveries(session: AsyncSession = Depends(db_helper.session_dependency)):
    return await crud.get_deliveries(session)


@router.get("/{id}/", response_model=GetDelivery)
async def get_delivery(id: int, session: AsyncSession = Depends(db_helper.session_dependency)):
    return await crud.get_delivery(id, session)


@router.post("/admin/", response_model=GetDelivery)
async def create_delivery(data: CreateDelivery, session: AsyncSession = Depends(db_helper.session_dependency)):
    return await crud.create_delivery(data, session)


@router.patch("/admin/{id}/", response_model=GetDelivery)
async def update_delivery(
        data: UpdateDelivery,
        delivery: Deliveries = Depends(get_delivery_by_id),
        session: AsyncSession = Depends(db_helper.session_dependency)):
    return await crud.update_delivery(
        delivery=delivery,
        data=data,
        session=session)


@router.delete("/admin/{id}/")
async def delete_delivery(delivery: Deliveries = Depends(get_delivery_by_id),
                         session: AsyncSession = Depends(db_helper.session_dependency)):
    await crud.delete_delivery(delivery, session)