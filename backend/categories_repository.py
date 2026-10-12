from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from models import Category


async def get_categories_data(session: AsyncSession) -> list[Category]:
    result = await session.exec(select(Category))
    return result.all()


async def get_category_data(session: AsyncSession, category_id: int) -> Category | None:
    return await session.get(Category, category_id)


async def update_category_data(
    session: AsyncSession, category_id: int, name: str
) -> Category | None:
    category = await session.get(Category, category_id)
    if category is None:
        return None
    category.name = name
    return await _save(session, category)


async def create_category_data(session: AsyncSession, name: str) -> Category:
    return await _save(session, Category(name=name))


async def delete_category_data(session: AsyncSession, category_id: int) -> bool:
    category = await session.get(Category, category_id)
    if category is None:
        return False

    await session.delete(category)
    await session.commit()
    return True


async def _save(session: AsyncSession, category: Category) -> Category:
    session.add(category)
    await session.commit()
    await session.refresh(category)
    return category
