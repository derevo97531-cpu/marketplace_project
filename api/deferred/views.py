from fastapi import APIRouter, Depends, HTTPException
from pyexpat import XMLParserType
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.sql.functions import session_user
from sqlalchemy.util import await_only

from api.deferred.dependencies import get_deferred_by_id
from api.deferred import crud
from api.deferred.schemes import CreateDeferred, UpdateDeferred, GetDeferred
from core.db_helper import db_helper
from core.dependencies import get_current_user
from core.models import Deferred

router = APIRouter(prefix="/deferred")


@router.get("/me/", response_model=list[GetDeferred])
async def get_my_deferred(session: AsyncSession = Depends(db_helper.session_dependency),
                          current_user: dict = Depends(get_current_user)):
    return await crud.get_deferred_by_user(current_user.get("user_id"), session)


@router.get("/{id}/", response_model=GetDeferred)
async def get_deferred(id: int, session: AsyncSession = Depends(db_helper.session_dependency)):
    return await crud.get_deferred(id, session)


@router.post("/", response_model=GetDeferred)
async def create_deferred(data: CreateDeferred,
                          session: AsyncSession = Depends(db_helper.session_dependency),
                          current_user: dict = Depends(get_current_user)):
    user_id = current_user.get("user_id")
    # if data.user_id != user_id:
    #     raise HTTPException(403, "Нельзя добавить товар в чужую корзину")

    # Проверка, есть ли этот товар в корзине
    existing = await crud.get_deferred_item(user_id, data.product_id, session)
    if existing:
        update_data = UpdateDeferred(quantity=existing.quantity + data.quantity)
        return await crud.update_deferred(existing, update_data, session)
    else:
        return await crud.create_deferred(user_id, data, session)


# @router.patch("/{id}/", response_model=GetDeferred)
# async def update_deferred(
#         data: UpdateDeferred,
#         deferred: Deferred = Depends(get_deferred_by_id),
#         session: AsyncSession = Depends(db_helper.session_dependency)):
#     return await crud.update_deferred(
#         deferred=deferred,
#         data=data,
#         session=session)


@router.delete("/{id}/")
async def delete_deferred_item(deferred: Deferred = Depends(get_deferred_by_id),
                        session: AsyncSession = Depends(db_helper.session_dependency),
                        current_user: dict = Depends(get_current_user)):
    if deferred.user_id != current_user.get("user_id"):
        raise HTTPException(403, "Нельзя удалять из чужой корзины")

    await crud.delete_deferred(deferred, session)
    return {"message": "Товар удалён из корзины"}
