from psycopg.errors import RestrictViolation
from sqlalchemy.exc import IntegrityError
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from db import save
from errors import CategoryHasProducts
from models import Category


async def get_categories_data(session: AsyncSession) -> list[Category]:
    result = await session.exec(select(Category))
    return list(result.all())


async def get_category_data(session: AsyncSession, category_id: int) -> Category | None:
    return await session.get(Category, category_id)


async def update_category_data(
    session: AsyncSession, category_id: int, name: str
) -> Category | None:
    category = await session.get(Category, category_id)
    if category is None:
        return None
    category.name = name
    return await save(session, category)


async def create_category_data(session: AsyncSession, name: str) -> Category:
    return await save(session, Category(name=name))


async def delete_category_data(session: AsyncSession, category_id: int) -> bool:
    category = await session.get(Category, category_id)
    if category is None:
        return False

    try:
        await session.delete(category)
        await session.commit()
    except IntegrityError as exc:
        await session.rollback()
        if isinstance(exc.orig, RestrictViolation):
            raise CategoryHasProducts from exc

        raise

    return True
