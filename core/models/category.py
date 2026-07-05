from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String
from .base import Base
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from core.models import Products


class Categories(Base):

    name: Mapped[str] = mapped_column(String(100))
    description: Mapped[str] = mapped_column(String(300))
    parent_id: Mapped[int]
    image_url: Mapped[str] = mapped_column(String(300))
    sort_order: Mapped[int]
    is_active: Mapped[bool] = mapped_column(default=True)

    products: Mapped[list["Products"]] = relationship(back_populates="category")
