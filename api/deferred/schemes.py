from pydantic import BaseModel, ConfigDict

class CreateDeferred(BaseModel):
    product_id: int
    price: int
    image_url: str
    quantity: int = 1

# class CreateDeferred(ForCreateDeferred):
#     user_id: int


class UpdateDeferred(BaseModel):
    quantity: int | None = None


class GetDeferred(CreateDeferred):
    model_config = ConfigDict(from_attributes=True)

    id: int


