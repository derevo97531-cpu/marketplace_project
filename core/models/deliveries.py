import enum

from sqlalchemy import ForeignKey, Enum
from sqlalchemy.orm import Mapped, mapped_column, relationship
from .base import Base
from typing import TYPE_CHECKING
if TYPE_CHECKING:
    from core.models import Users

class StatusDelivery(str, enum.Enum):
    RECEIVED = "received"
    REJECTED = "rejected"
    RETURNED = "returned"


class Deliveries(Base):

    order_id: Mapped[int] = mapped_column(ForeignKey("orders.id"))
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    product_id: Mapped[int] = mapped_column(ForeignKey("products.id", ondelete="CASCADE"))
    price: Mapped[int]
    image_url: Mapped[str]
    quantity: Mapped[int]
    status: Mapped[StatusDelivery] = mapped_column(Enum(StatusDelivery), default=StatusDelivery.RECEIVED)

    user: Mapped["Users"] = relationship(back_populates="deliveries")
