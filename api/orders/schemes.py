from pydantic import BaseModel, ConfigDict
from datetime import date

from core.models.orders import OrdersStatus, OrderPayment


class CreateOrder(BaseModel):
    point_id: int
    status: OrdersStatus
    payment_method: OrderPayment
    price: int
    image_url: str
    quantity: int
    expected_at: date


class UpdateOrderClient(BaseModel):
    point_id: int | None = None



class UpdateOrderAdmin(BaseModel):
    status: OrdersStatus | None = None
    expected_at: date | None = None


class GetOrder(CreateOrder):
    model_config = ConfigDict(from_attributes=True)

    id: int


class CreateOrderFromDeferred(BaseModel):
    deferred_id: int
    point_id: int
    payment: OrderPayment
