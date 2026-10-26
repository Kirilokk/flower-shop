from collections.abc import AsyncIterator

from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine
from sqlmodel import SQLModel
from sqlmodel.ext.asyncio.session import AsyncSession

from settings import settings

engine = create_async_engine(settings.db_url, future=True)
async_session = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


async def get_session() -> AsyncIterator[AsyncSession]:
    """
    Provide a database session for the lifetime of a single request.

    Yields:
        Session bound to the DB engine.
    """
    async with async_session() as session:
        yield session


async def save[T: SQLModel](session: AsyncSession, obj: T) -> T:
    session.add(obj)
    await session.commit()
    await session.refresh(obj)
    return obj
