
from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column

from .base import Base


class Storage(Base):

    name: Mapped[str] = mapped_column(String(100), nullable=False)
    address: Mapped[str] = mapped_column(String(300), nullable=False)
