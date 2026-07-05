from typing import Annotated
from fastapi import Depends, HTTPException, Path
from sqlalchemy.ext.asyncio import AsyncSession
from core.db_helper import db_helper
from api.profiles.crud import get_profile
from core.dependencies import get_current_user


async def get_profile_by_id(id: Annotated[int, Path], session: AsyncSession = Depends(db_helper.session_dependency)):
    profile = await get_profile(id, session)

    if profile:
        return profile

    raise HTTPException(400, "Профиль не был найден")
