from typing import TYPE_CHECKING

from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .base import Base

if TYPE_CHECKING:
    from core.models import Profiles
    from core.models import Deferred
    from core.models import Orders
    from core.models import Deliveries

class Users(Base):

    username: Mapped[str | None] = mapped_column(String(30))
    email: Mapped[str | None] = mapped_column(String(100), unique=True, index=True, nullable=True)
    hashed_password: Mapped[str | None] = mapped_column(String(128))
    oauth_provider: Mapped[str | None]
    oauth_id: Mapped[str |None]
    is_active: Mapped[bool] = mapped_column(default=True)
    phone_number: Mapped[str] = mapped_column(String(20), unique=True, index=True)
    is_admin: Mapped[bool] = mapped_column(default=False)

    profile: Mapped["Profiles"] = relationship(back_populates="user")
    deferred: Mapped[list["Deferred"]] = relationship(back_populates="user")
    orders: Mapped[list["Orders"]] = relationship(back_populates="user")
    deliveries: Mapped[list["Deliveries"]] = relationship(back_populates="user")
