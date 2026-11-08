from sqlmodel import col, select
from sqlmodel.ext.asyncio.session import AsyncSession

from db import save_unique
from errors import ProductIsNotUnique
from models import Category, Product


async def get_products(session: AsyncSession, category_id: int | None = None) -> list[Product]:
    query = select(Product)

    if category_id is not None:
        query = query.where(col(Product.category_id) == category_id)

    query = query.order_by(col(Product.id))
    result = await session.exec(query)

    return list(result.all())


async def create_product(
    session: AsyncSession, name: str, price: int, category_id: int
) -> Product | None:
    category = await session.get(Category, category_id)

    if category is None:
        return None

    product = Product(name=name, price=price, category_id=category_id)
    return await save_unique(session, product, ProductIsNotUnique)


async def update_product(
    session: AsyncSession, product_id: int, name: str, price: int
) -> Product | None:
    product = await session.get(Product, product_id)

    if product is None:
        return None

    product.name = name
    product.price = price

    return await save_unique(session, product, ProductIsNotUnique)


async def delete_product(session: AsyncSession, product_id: int) -> bool:
    product = await session.get(Product, product_id)

    if product is None:
        return False

    await session.delete(product)
    await session.commit()

    return True
