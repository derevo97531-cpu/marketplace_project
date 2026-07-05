from pydantic import BaseModel, ConfigDict


class CreateCategory(BaseModel):
    name: str
    description: str
    parent_id: int
    image_url: str
    sort_order: int
    is_active: bool


class GetCategory(CreateCategory):
    model_config = ConfigDict(from_attributes=True)

    id: int


class UpdateCategory(BaseModel):
    name: str | None = None
    description: str | None = None
    parent_id: int | None = None
    image_url: str | None = None
    sort_order: int | None = None
    is_active: bool | None = None
