from pydantic import BaseModel, ConfigDict, EmailStr
from datetime import date

class Token(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    access_token: str
    token_type: str = "Bearer"


class VerifyRequest(BaseModel):
    phone_number: str
    code: str


class LoginForm(BaseModel):
    phone_number: str
    password: str # Эта переменная хранит обычный пароль, который в дальнейшем хешируется


class RegistrationForm(BaseModel):
    phone_number: str
    hashed_password: str


class VerifyRegistration(RegistrationForm):
    code: str | None = None



class CreateProfile(BaseModel):
    avatar_url: str | None = None
    birth_day: date | None = None


class UpdateUser(BaseModel):
    username: str | None = None
    email: EmailStr | None = None


# class StatusUser(BaseModel):
#     model_config = ConfigDict(from_attributes=True)
#
#     is_admin: bool
