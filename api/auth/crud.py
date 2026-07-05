from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from api.auth.schemes import LoginForm, RegistrationForm, UpdateUser
from core.models import Users
from .sms_control.sms import request_otp
from fastapi import HTTPException
from .service.security import get_password_hash




async def get_user_by_phone(phone: str, session: AsyncSession) -> Users | None:
    stmt = select(Users).where(Users.phone_number == phone)
    user = await session.execute(stmt)
    return user.scalars().one_or_none()


async def get_user_by_id(id: int, session: AsyncSession) -> Users | None:
    return await session.get(Users, id)


async def create_user(data: RegistrationForm, session: AsyncSession) ->  Users:
    user = Users(**data.model_dump())
    user.hashed_password = get_password_hash(user.hashed_password)
    session.add(user)
    try:
        await session.commit()
        return user
    except:
        await session.rollback()
        raise


async def update_user(data: UpdateUser, user: Users, session: AsyncSession) -> Users:
    for key, val in data.model_dump(exclude_unset=True).items():
        setattr(user, key, val)

    session.add(user)
    await session.commit()
    return user
