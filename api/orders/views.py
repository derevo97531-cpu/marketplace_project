from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.sql.functions import session_user

from api.orders.dependencies import get_order_by_id
from api.orders import crud
from api.orders.schemes import CreateOrder, UpdateOrder, GetOrder
from core.db_helper import db_helper
from core.models import Orders

router = APIRouter(prefix="/orders")


@router.get("/", response_model=list[GetOrder])
async def get_orders(session: AsyncSession = Depends(db_helper.session_dependency)):
    return await crud.get_orders(session)


@router.get("/{id}/", response_model=GetOrder)
async def get_order(id: int, session: AsyncSession = Depends(db_helper.session_dependency)):
    return await crud.get_order(id, session)


@router.post("/", response_model=GetOrder)
async def create_order(data: CreateOrder, session: AsyncSession = Depends(db_helper.session_dependency)):
    return await crud.create_order(data, session)


@router.patch("/{id}/", response_model=GetOrder)
async def update_order(
        data: UpdateOrder,
        order: Orders = Depends(get_order_by_id),
        session: AsyncSession = Depends(db_helper.session_dependency)):
    return await crud.update_order(
        order=order,
        data=data,
        session=session)


@router.delete("/{id}/")
async def delete_order(order: Orders = Depends(get_order_by_id),
                         session: AsyncSession = Depends(db_helper.session_dependency)):
    await crud.delete_order(order, session)