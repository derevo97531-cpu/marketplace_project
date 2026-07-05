from pydantic import BaseModel, ConfigDict, EmailStr
from datetime import date



class CreateProfile(BaseModel):
    avatar_url: str | None = None
    birth_date: date | None = None


class UpdateProfile(BaseModel):
    avatar_url: str | None = None
    birth_date: date | None = None


class GetProfile(UpdateProfile):
    model_config = ConfigDict(from_attributes=True)

    id: int

class User(BaseModel):
    username: str | None
    email: EmailStr | None
    hashed_password: str
    is_active: bool
    phone_number: str


class FullUpdateProfile(BaseModel):
    avatar_url: str | None = None
    birth_date: date | None = None

    username: str | None = None
    email: EmailStr | None = None


class GetProfileWithUser(GetProfile):
    model_config = ConfigDict(from_attributes=True)

    user_data: User

