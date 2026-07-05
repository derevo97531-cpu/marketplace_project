from pydantic import BaseModel, ConfigDict
from datetime import date

from core.models.orders import OrdersStatus, OrderPayment


class CreateOrder(BaseModel):
    user_id: int
    point_id: int
    status: OrdersStatus
    payment_method: OrderPayment
    price: int
    image_url: str
    quantity: int
    expected_at: date


class UpdateOrder(BaseModel):
    user_id: int | None = None
    point_id: int | None = None
    status: OrdersStatus | None = None
    payment_method: OrderPayment | None = None
    price: int | None = None
    image_url: str | None = None
    quantity: int | None = None
    expected_at: date | None = None


class GetOrder(CreateOrder):
    model_config = ConfigDict(from_attributes=True)

    id: int


