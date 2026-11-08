from collections.abc import AsyncIterator

from psycopg.errors import UniqueViolation
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine
from sqlmodel import SQLModel
from sqlmodel.ext.asyncio.session import AsyncSession

from errors import AppError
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


async def save_unique[T: SQLModel](session: AsyncSession, obj: T, error: type[AppError]) -> T:
    """
    Save object, turning a unique-constraint violation into the given API error.

    Args:
        session: Database session.
        obj: Object to save.
        error: AppError subclass to raise when a unique constraint is violated.

    Raises:
        AppError: `error`, if the DB reports a unique violation.
    """
    try:
        return await save(session, obj)
    except IntegrityError as exc:
        await session.rollback()
        if isinstance(exc.orig, UniqueViolation):
            raise error from exc
        raise
