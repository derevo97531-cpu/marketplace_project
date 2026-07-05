from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from api.profiles.schemes import CreateProfile, UpdateProfile
from core.models import Users, Profiles


async def get_profile(id: int, session: AsyncSession) -> Profiles | None:
    return await session.get(Profiles, id)


async def get_profile_by_user_id(user_id: int, session: AsyncSession) -> Profiles | None:
    stmt = select(Profiles).where(Profiles.user_id == user_id)
    res = await session.execute(stmt)
    return res.scalars().one_or_none()


async def get_profiles(session: AsyncSession) -> list[Profiles]:
    stmt = select(Profiles).order_by(Profiles.updated_at)
    profiles = await session.execute(stmt)
    return list(profiles.scalars())


async def create_profile(user_id: int, data: CreateProfile, session: AsyncSession) -> Profiles: # user_id передаётся отдельно чтобы мой бэкенд передан нужный id из токена и чтобы сам user не смог подставить рандомный id
    profile = Profiles(user_id=user_id, **data.model_dump())
    session.add(profile)
    try:
        await session.commit()
        return profile
    except:
        await session.rollback()
        raise


async def update_profile(profile: Profiles, data: UpdateProfile, session: AsyncSession) -> Profiles:
    for key, val in data.model_dump(exclude_unset=True).items():
        setattr(profile, key, val)
    await session.commit()
    return profile


async def delete_profile(profile: Profiles, session: AsyncSession):
    await session.delete(profile)


async def get_data_of_user_by_user_id(user_id: int, session: AsyncSession) -> Profiles | None:
    stmt = select(Profiles).where(Profiles.user_id == user_id).options(selectinload(Profiles.user))
    res = await session.execute(stmt)
    profile = res.scalars().one_or_none()
    profile_data = { # это нужно, т.к. используется options(selectinload(Profiles.user)) а также то что в возвращаемой в эндпоинте схеме есть поле user_data: User, если не использовать такой словарь - ошибка
        "id": profile.id,
        "user_id": profile.user_id,
        "avatar_url": profile.avatar_url,
        "birth_date": profile.birth_date,
        "user_data": {
            "username": profile.user.username,
            "email": profile.user.email,
            "hashed_password": profile.user.hashed_password,
            "is_active": profile.user.is_active,
            "phone_number": profile.user.phone_number
        }
    }
    return profile_data
