from fastapi import Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from api.auth import crud
from sqlalchemy import select
from core.db_helper import db_helper
from core.models import Users


async def get_status_user_by_phone(phone: str, session: AsyncSession = Depends(db_helper.session_dependency)) -> bool:
    user = await crud.get_user_by_phone(phone, session)
    if not user:
        return False

    return user.is_admin


async def get_user_id_by_phone(phone: str, session: AsyncSession = Depends(db_helper.session_dependency)):
    user = await crud.get_user_by_phone(phone, session)
    if not user:
        raise HTTPException(400)

    return user.id
