import enum # это встроенный в пайтон модуль для создания перечислений

from datetime import date
from sqlalchemy import ForeignKey, Enum
from sqlalchemy.orm import Mapped, mapped_column, relationship
from .base import Base
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from core.models import Users


class OrdersStatus(str, enum.Enum): # Наследование только str означает, что все объекты на основе класса OrdersStatus будут строками, enum.Enum делает так, чтобы объекты были не просто строками, но и элементами перечисления
    PENDING = "pending"
    PAID = "paid"
    PROCESSING = "processing"
    SHIPPED = "shipped"
    READY_FOR_PICKUP = "ready_for_pickup"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class OrderPayment(str, enum.Enum):
    IMMEDIATELY = "immediately"
    ON_RECEIPT = "on_receipt"


class Orders(Base):

    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE")) # CASCADE означает что при удалении конкретного пользователя, все строки из этой таблицы (orders), ссылающиеся, через foreignKey, на удаляемого пользователя, тоже будут удалены
    point_id: Mapped[int] = mapped_column(ForeignKey("points.id"))
    status: Mapped[OrdersStatus] = mapped_column(Enum(OrdersStatus), default=OrdersStatus.PENDING) # Enum это параметр, который делает так, что в БД в данном столбце могут быть только статусы из OrderStatus, и ничего другого
    payment_method: Mapped[OrderPayment] = mapped_column(Enum(OrderPayment), default=OrderPayment.IMMEDIATELY)
    price: Mapped[int]
    image_url: Mapped[str]
    quantity: Mapped[int] = mapped_column(default=1)
    expected_at: Mapped[date] = mapped_column(nullable=False)

    user: Mapped["Users"] = relationship(back_populates="orders")
