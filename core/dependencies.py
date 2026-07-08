# core/dependencies.py
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt

from core.config import config


security = HTTPBearer()


async def get_current_user(
    token: HTTPAuthorizationCredentials = Depends(security) # теперь token это экземпляр класса HTTPAuthorizationCredentials, а этот класс имеет атрибут credentials, ниже через объект token (который является параметром этой функции) вызывается атрибут credentials, который содержит JWT-токен
) -> dict:
    """Декодирует JWT и возвращает данные пользователя"""
    try:
        payload = jwt.decode(
            token.credentials, # здесь передаётся токен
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

# Фронтенд содержит токен (если пользователь авторизовался)
#
# Если пользователь нажмёт на кнопку на фронте из-за которой фронт должен отправить запрос на бэк, то на бэк будет отправлен запрос, а именно на конкретный эндпоинт бэка будет отправлен запрос (т.е. на какой url фронт отправляет запрос на тот эндпоинт содержащий такой url этот запрос и прийдёт, учитывая метод отправки, конечно)
#
# Такой запрос содержит заголовок типа Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
#
# Если эндпоинт на который был отправлен запрос зависит от get_current_user (например current_user: dict = Depends(get_current_user)), то FastAPI создаст отдельную "задачу" для выполнения get_current_user ДЛЯ ЭТОГО КОНКРЕТНОГО ЗАПРОСА (т.е. токен содержащий id будет обрабатываться в конкретной задаче, и если запросов на один такой эндпоинт будет много запросов, то для каждого запроса будет создана своя задача, соответственно токены, а это значит и пользователи с их данными, не будут перепутаны)
#
# После создания такой задачи, выполниться функция get_current_user, но т.к. она зависит от security являющемся экземпляром класса HTTPBearer, то в параметр token будет передан JWT-токен из заголовка (Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...) запроса который был отправлен на эндпоинт зависящий от get_current_user. Но этот JWT-токен будет передан не напрямую параметру token а атрибуту credentials (т.е. получить токен возможно вызвав атрибут - token.credentials)
#
# Такая передача токена обусловлена тем что в момент создания отдельной задачи, когда выполняется функция get_current_user, ВЫЗЫВАЕТСЯ security, она читает заголовок запроса (т.е. Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...) и возвращает токен (но он доступен через атрибут credantials)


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