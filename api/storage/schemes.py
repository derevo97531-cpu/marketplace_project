from pydantic import BaseModel, ConfigDict


class CreateStorage(BaseModel):
    name: str
    address: str


class UpdateStorage(BaseModel):
    name: str | None = None
    address: str | None = None


class GetStorage(CreateStorage):
    model_config = ConfigDict(from_attributes=True)

    id: int


