from fastapi import HTTPException, Depends, Path
from typing import Annotated

from sqlalchemy.ext.asyncio import AsyncSession
from .crud import get_point
from core.db_helper import db_helper


async def get_point_by_id(id: Annotated[int, Path], session: AsyncSession = Depends(db_helper.session_dependency)):
    point = await get_point(id, session)

    if point:
        return point

    raise HTTPException(400, "Пункт выдачи не найдена")




