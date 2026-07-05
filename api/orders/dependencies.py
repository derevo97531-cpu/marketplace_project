from typing import Annotated
from fastapi import Depends, HTTPException, Path
from sqlalchemy.ext.asyncio import AsyncSession
from core.db_helper import db_helper
from api.orders.crud import get_order

async def get_order_by_id(id: Annotated[int, Path], session: AsyncSession = Depends(db_helper.session_dependency)):
    order = await get_order(id=id, session=session)

    if order:
        return order

    raise HTTPException(400, "Ордер не был найден")

