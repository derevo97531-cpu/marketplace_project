import datetime

from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, declared_attr
from sqlalchemy import DateTime, func


class Base(DeclarativeBase):
    __abstract__ = True

    id: Mapped[int] = mapped_column(primary_key=True)
    created_at: Mapped[datetime] = mapped_column( # Это поле нужно чтобы в БД был столбец, который содержит время, в которое была создана запись (когда зарегистрировался user, когда был добалвлен товар)
        DateTime(timezone=True), # указывает базе данных использовать тип данных с поддержкой часовых поясов, который автоматически приводит любое входящее время к единому стандарту UTC
        server_default=func.now() # при создании записи ставит текущее время
    )
    updated_at: Mapped[datetime] = mapped_column( # Это поле нужно, чтобы отслеживать, когда были внесены запись была изменена
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()) # при каждом обновлении записи, в это поле будет автоматически обновляться на текущее время; эта инструкция для SQLAlchemy, т.е. это влияет на работу кода пайтон и в миграции это не будет отражаться


    @declared_attr.directive
    def __tablename__(cls):
        return cls.__name__.lower()