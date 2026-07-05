from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker
from .config import config

class DbHelper:
    def __init__(self):
        self.engine = create_async_engine(
            url=config.DB_URL,
            echo=config.ECHO
        )
        self.session_factory = async_sessionmaker(
            bind=self.engine,
            autoflush=False,
            autocommit=False,
            expire_on_commit=False
        )


    async def session_dependency(self):
        async with self.session_factory() as session:
            yield session


db_helper = DbHelper()
