from pydantic import BaseModel, ConfigDict


class CreateProduct(BaseModel):
    name: str
    description:str
    price: int
    image_url: str
    quality_control:bool
    is_active: bool


class UpdateProduct(BaseModel):
    name: str | None = None
    description: str | None = None
    price: int | None = None
    image_url: str | None = None
    quality_control: bool | None = None
    is_active: bool | None = None


class GetProduct(CreateProduct):
    model_config = ConfigDict(from_attributes=True)

    id: int


