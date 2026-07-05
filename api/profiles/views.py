from html.parser import HTMLParser

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.sql.functions import session_user
from sqlalchemy.util import await_only
from api.auth.crud import update_user, get_user_by_id
from api.auth.schemes import UpdateUser
from api.profiles.dependencies import get_profile_by_id
from api.profiles import crud
from api.profiles.schemes import CreateProfile, UpdateProfile, GetProfile, GetProfileWithUser, FullUpdateProfile
from core.db_helper import db_helper
from core.dependencies import get_current_user
from core.models import Profiles

router = APIRouter(prefix="/profiles")


@router.get("/me/", response_model=GetProfileWithUser)
async def get_profile_with_user_data(
        current_user: dict = Depends(get_current_user),
        session: AsyncSession = Depends(db_helper.session_dependency)):
    profile = await crud.get_data_of_user_by_user_id(current_user.get("user_id"), session)

    return GetProfileWithUser.model_validate(profile)


# @router.post("/me/", response_model=GetProfile)
# async def create_profile(data: CreateProfile, current_user: dict = Depends(get_current_user), session: AsyncSession = Depends(db_helper.session_dependency)):
#     user_id = current_user.get("user_id")
#     existing_profile = await crud.get_profile(user_id, session)
#     if existing_profile:
#         raise HTTPException(409, "Profile already exists")
#     return await crud.create_profile(current_user.get("user_id"), data, session)


@router.patch("/me/", response_model=GetProfileWithUser)
async def update_profile(
        data: FullUpdateProfile,
        current_user: dict = Depends(get_current_user),
        session: AsyncSession = Depends(db_helper.session_dependency)):

    user_id = current_user.get("user_id")

    profile = await crud.get_profile_by_user_id(user_id, session)
    if not profile:
        raise HTTPException(404, "Profile was not found")

    profile_data = UpdateProfile(avatar_url=data.avatar_url, birth_date=data.birth_date)
    await crud.update_profile(profile, profile_data, session)


    user_data = UpdateUser(username=data.username, email=data.email)
    user = await get_user_by_id(user_id, session)
    await update_user(user_data, user, session)

    updated_profile = await crud.get_data_of_user_by_user_id(user_id, session)
    return GetProfileWithUser.model_validate(updated_profile)


@router.delete("/me/")
async def delete_profile(profile: Profiles = Depends(get_profile_by_id),
                         session: AsyncSession = Depends(db_helper.session_dependency)):
    await crud.delete_profile(profile, session)


@router.get("/admin/", response_model=list[GetProfile])
async def get_profiles(current_user: dict = Depends(get_current_user), session: AsyncSession = Depends(db_helper.session_dependency)):
    if current_user.get("is_admin"):
        return await crud.get_profiles(session)
    raise HTTPException(401)
