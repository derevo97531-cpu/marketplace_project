from sqlalchemy import ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from .base import Base
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from core.models import Users


class Deferred(Base):

    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    product_id: Mapped[int] = mapped_column(ForeignKey("products.id", ondelete="CASCADE"))
    price: Mapped[int]
    image_url: Mapped[str]
    quantity: Mapped[int] = mapped_column(default=1)

    user: Mapped["Users"] = relationship(back_populates="deferred")

