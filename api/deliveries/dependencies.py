from typing import Annotated
from fastapi import Depends, HTTPException, Path
from sqlalchemy.ext.asyncio import AsyncSession
from core.db_helper import db_helper
from api.deliveries.crud import get_delivery

async def get_delivery_by_id(id: Annotated[int, Path], session: AsyncSession = Depends(db_helper.session_dependency)):
    delivery = await get_delivery(id=id, session=session)

    if delivery:
        return delivery

    raise HTTPException(400, "Продукт не был найден")

