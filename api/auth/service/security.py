from datetime import timedelta, datetime, timezone
from jose import jwt
from passlib.context import CryptContext
from core.config import config

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def verify_password(plain_password: str, hash_password: str) -> bool:
    return pwd_context.verify(plain_password, hash_password)


def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)


def get_access_token(data: dict, expiration_time: timedelta | None = None) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (expiration_time or timedelta(minutes=15))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, config.SECRET_KEY, config.ALGORITHM)
