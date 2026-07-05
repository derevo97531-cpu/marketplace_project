from pydantic import BaseModel, ConfigDict


class CreatePoint(BaseModel):
    address: str
    working_hours: str
    phone: str
    is_active: bool


class GetPoint(CreatePoint):
    model_config = ConfigDict(from_attributes=True)

    id: int


class UpdatePoint(BaseModel):
    address: str | None = None
    working_hours: str | None = None
    phone: str | None = None
    is_active: bool | None = None
