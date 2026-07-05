from fastapi import HTTPException, Depends, Path
from typing import Annotated

from sqlalchemy.ext.asyncio import AsyncSession
from .crud import get_category
from core.db_helper import db_helper


async def get_category_by_id(id: Annotated[int, Path], session: AsyncSession = Depends(db_helper.session_dependency)):
    category = await get_category(id, session)

    if category:
        return category

    raise HTTPException(400, "Категория не найдена")




