from sqlmodel import col, select
from sqlmodel.ext.asyncio.session import AsyncSession

from db import save
from models import Category, Product


async def create_product(
    session: AsyncSession, name: str, price: int, category_id: int
) -> Product | None:
    category = await session.get(Category, category_id)

    if category is None:
        return None

    return await save(session, Product(name=name, price=price, category_id=category_id))


async def get_products(session: AsyncSession, category_id: int | None = None) -> list[Product]:
    query = select(Product)

    if category_id is not None:
        query = query.where(col(Product.category_id) == category_id)

    query = query.order_by(col(Product.id))
    result = await session.exec(query)

    return list(result.all())
