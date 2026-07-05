from typing import Annotated
from fastapi import Depends, HTTPException, Path
from sqlalchemy.ext.asyncio import AsyncSession
from core.db_helper import db_helper
from api.storage.crud import get_storage

async def get_storage_by_id(id: Annotated[int, Path], session: AsyncSession = Depends(db_helper.session_dependency)):
    storage = await get_storage(id=id, session=session)

    if storage:
        return storage

    raise HTTPException(400, "Склад не был найден")

