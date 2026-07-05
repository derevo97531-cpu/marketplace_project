from typing import Annotated
from fastapi import Depends, HTTPException, Path
from sqlalchemy.ext.asyncio import AsyncSession
from core.db_helper import db_helper
from api.deferred.crud import get_deferred

async def get_deferred_by_id(id: Annotated[int, Path], session: AsyncSession = Depends(db_helper.session_dependency)):
    deferred = await get_deferred(id=id, session=session)

    if deferred:
        return deferred

    raise HTTPException(400, "Отложенный товар не был найден")

