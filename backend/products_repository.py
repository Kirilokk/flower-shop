from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from db import save
from models import Category, Product


async def get_products(session: AsyncSession) -> list[Product]:
    result = await session.exec(select(Product))
    return result.all()


async def create_product(
    session: AsyncSession, name: str, price: int, category_id: int
) -> Product | None:
    category = await session.get(Category, category_id)

    if category is None:
        return None

    return await save(session, Product(name=name, price=price, category_id=category_id))
