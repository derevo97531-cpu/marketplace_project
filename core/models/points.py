from sqlalchemy.orm import Mapped, relationship
from .base import Base
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from core.models import Orders

class Points(Base):

    address: Mapped[str]
    working_hours: Mapped[str]
    phone: Mapped[str]
    is_active: Mapped[bool]

