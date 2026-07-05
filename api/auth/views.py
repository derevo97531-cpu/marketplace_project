from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from .service.security import verify_password, get_access_token
from api.auth.schemes import LoginForm, VerifyRequest, RegistrationForm, VerifyRegistration, Token, StatusUser
from core.db_helper import db_helper
from .crud import get_user_by_phone, create_user
from .sms_control.sms import verify_otp, request_otp
from core.dependencies import get_current_user
from api.profiles import crud
from api.profiles.schemes import CreateProfile

router = APIRouter(prefix="/users")


@router.post("/login")
async def login(data: LoginForm, session: AsyncSession = Depends(db_helper.session_dependency)):
    user = await get_user_by_phone(data.phone_number, session)
    if not user:
        raise HTTPException(status_code=400, detail="Пользователь не найден")

    varify = verify_password(data.password, user.hashed_password)
    if not varify:
        raise HTTPException(status_code=400, detail="не верный номер или пароль")
    try:
        await request_otp(data.phone_number)
    except Exception as e:
        print(e)
    return {
        "message": "Код подтверждения отправлен на ваш номер телефона",
        "phone_number": data.phone_number,
        "expires_in": 300  # 5 минут
    }


@router.post("/login/otp", response_model=Token)
async def login_otp(data: VerifyRequest, session: AsyncSession = Depends(db_helper.session_dependency)):
    is_valid = await verify_otp(data.phone_number, data.code)
    if is_valid:
        user = await get_user_by_phone(data.phone_number, session)

        access_token = get_access_token({"sub": str(user.id), "is_admin": user.is_admin, "user_id": user.id}) # user_id необходим чтобы фронт взял это id и использовал в дальнейшем для создания записей в БД для этого пользователя
        return {"access_token": access_token, "token_type": "Bearer"}

    raise HTTPException(400, "Неверный код")


@router.post("/registration")
async def registration(data: RegistrationForm, session: AsyncSession = Depends(db_helper.session_dependency)):
    is_user = await get_user_by_phone(data.phone_number, session)
    if is_user:
        raise HTTPException(400, "Пользователь с таким номером уже зарегистрирован")

    try:
        await request_otp(data.phone_number)
    except Exception as e:
        print(e)

    return {
        "message": "Код подтверждения отправлен на ваш номер телефона",
        "phone_number": data.phone_number,
        "expires_in": 300  # 5 минут
    }


@router.post("/registration/otp", response_model=Token)
async def registration_otp(data: VerifyRegistration, session: AsyncSession = Depends(db_helper.session_dependency)):
    is_valid = await verify_otp(data.phone_number, data.code)

    if is_valid:
        correct_data = RegistrationForm(phone_number=data.phone_number, hashed_password=data.hashed_password)
        user = await create_user(correct_data, session)

        profile = CreateProfile(avatar_url=None,
                                birth_date=None)
        await crud.create_profile(user.id, profile, session)

        access_token = get_access_token({"sub": str(user.id), "is_admin": False, "user_id": user.id})
        return {"access_token": access_token, "token_type": "Bearer"}

    raise HTTPException(400, "Неверный код")


# @router.get("/status_user", response_model=StatusUser)
# async def get_status(phone: str, session: AsyncSession = Depends(db_helper.session_dependency)):
#     status = await get_status_user_by_phone(phone, session)
#     return status
