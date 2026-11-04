from psycopg.errors import RestrictViolation, UniqueViolation
from sqlalchemy.exc import IntegrityError
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from db import save
from errors import CategoryHasProducts, CategoryIsNotUnique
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

    return await _save_unique_category(session, category)


async def create_category_data(session: AsyncSession, name: str) -> Category:
    return await _save_unique_category(session, Category(name=name))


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


async def _save_unique_category(session: AsyncSession, category: Category) -> Category:
    try:
        return await save(session, category)
    except IntegrityError as exc:
        await session.rollback()
        if isinstance(exc.orig, UniqueViolation):
            raise CategoryIsNotUnique from exc
        raise
