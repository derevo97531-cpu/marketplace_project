from pydantic import BaseModel, ConfigDict

from core.models.deliveries import StatusDelivery


class CreateDelivery(BaseModel):
    order_id: int
    user_id: int
    product_id: int
    price: int
    image_url: str
    quantity: int
    status: StatusDelivery


class UpdateDelivery(BaseModel):
    order_id: int | None = None
    user_id: int | None = None
    product_id: int | None = None
    price: int | None = None
    image_url: str | None = None
    quantity: int | None = None
    status: StatusDelivery | None = None


class GetDelivery(CreateDelivery):
    model_config = ConfigDict(from_attributes=True)

    id: int


