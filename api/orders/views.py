from datetime import date, timedelta, datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from api.orders.dependencies import get_order_by_id
from api.orders import crud
from api.orders.schemes import CreateOrder, GetOrder, CreateOrderFromDeferred, UpdateOrderClient
from core.db_helper import db_helper
from core.dependencies import get_current_user
from core.models import Orders, Deferred

router = APIRouter(prefix="/orders")


@router.get("/", response_model=list[GetOrder])
async def get_orders(current_user: dict = Depends(get_current_user),
                     session: AsyncSession = Depends(db_helper.session_dependency)):
    return await crud.get_orders_by_user(current_user.get("user_id"), session)


@router.get("/{id}/", response_model=GetOrder)
async def get_order(id: int, session: AsyncSession = Depends(db_helper.session_dependency)):
    return await crud.get_order(id, session)


@router.post("/from-deferred/", response_model=GetOrder)
async def create_order_from_deferred_item(data: CreateOrderFromDeferred,
                                          session: AsyncSession = Depends(db_helper.session_dependency),
                                          current_user: dict = Depends(get_current_user)):
    user_id = current_user.get("user_id")

    deferred_item = await session.get(Deferred, data.deferred_id)
    if not deferred_item:
        raise HTTPException(404, "Товар в корзине не найден")

    if deferred_item.user_id != user_id:
        raise HTTPException(403, "Нельзя заказать чужой товар")

    try:
        order = Orders(
            user_id=user_id,
            point_id=data.point_id,
            status="pending",
            payment_method=data.payment,
            price=deferred_item.price,
            image_url=deferred_item.image_url,
            quantity=deferred_item.quantity,
            expected_at=date.today() + timedelta(days=2)
        )
        session.add(order)
        # await session.flush() # это нужно для того чтобы SQLAlchemy сгенерировал SQL запрос в БД, после чего данные заказа запишутся в БД, но не сохранятся, т.е. не закомитятся, основная причина использования flush, это то что после добавления данных в таблицу, у заказа также появится id, т.е. колонка id автоматически заполнится
        await session.delete(deferred_item)
        await session.commit()
        # await session.refresh(order) refresh здесь лишний

        return order
    except Exception as e:
        await session.rollback() # rollback отменят все изменения в транзакции, возвращает БД в исходное состояние
        raise HTTPException(500, f"Ошибка создания заказа: {e}")


@router.patch("/{id}/", response_model=GetOrder)
async def update_order(
        data: UpdateOrderClient,
        order: Orders = Depends(get_order_by_id),
        session: AsyncSession = Depends(db_helper.session_dependency),
        current_user: dict = Depends(get_current_user)):

    user_id = current_user.get("user_id")
    if order.user_id != user_id:
        raise HTTPException(400, "Нельзя изменить чужой заказ")

    if datetime.now(timezone.utc) - order.created_at > timedelta(minutes=10):
        raise HTTPException(200, "Прошло больше 10 минут с момента заказа. Заказ уже изменить невозможно")

    return await crud.update_order(
        order=order,
        data=data,
        session=session)


@router.delete("/{id}/")
async def delete_order(
        order: Orders = Depends(get_order_by_id),
        session: AsyncSession = Depends(db_helper.session_dependency),
        current_user: dict = Depends(get_current_user)):
    if order.user_id != current_user.get("user_id"):
        raise HTTPException(403, "Нельзя отменить чужой заказ")

    await crud.delete_order(order, session)
    return {"message": "Заказ отменён"}