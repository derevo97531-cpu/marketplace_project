# core/dependencies.py
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt

from core.config import config


security = HTTPBearer()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
) -> dict:
    """Декодирует JWT и возвращает данные пользователя"""
    try:
        payload = jwt.decode(
            credentials.credentials,
            config.SECRET_KEY,
            algorithms=[config.ALGORITHM]
        )
        return {
            "user_id": int(payload.get("sub")),
            "is_admin": payload.get("is_admin")
        }
    except jwt.JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Недействительный токен"
        )



# async def require_auth(current_user: dict = Depends(get_current_user)):
#     """Требует авторизации (любой пользователь)"""
#     if not current_user:
#         raise HTTPException(
#             status_code=status.HTTP_401_UNAUTHORIZED,
#             detail="Необходима авторизация"
#         )
#     return current_user
#
#
# async def require_admin(current_user: dict = Depends(get_current_user)):
#     """Требует прав администратора"""
#     if not current_user.get("is_admin"):
#         raise HTTPException(
#             status_code=status.HTTP_403_FORBIDDEN,
#             detail="Доступ запрещён. Требуются права администратора."
#         )
#     return current_user