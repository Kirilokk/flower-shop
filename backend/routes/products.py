from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel.ext.asyncio.session import AsyncSession
from starlette import status

from db import get_session
from dependencies import get_current_admin
from models import Product
from products_repository import create_product, get_products
from schemas import ProductRequest

router = APIRouter(tags=["products"])


@router.get("/products")
async def get_products_endpoint(
    session: Annotated[AsyncSession, Depends(get_session)], category_id: int | None = None
) -> list[Product]:
    result = await get_products(session=session, category_id=category_id)

    return result


@router.post(
    "/products", status_code=status.HTTP_201_CREATED, dependencies=[Depends(get_current_admin)]
)
async def create_product_endpoint(
    request: ProductRequest, session: Annotated[AsyncSession, Depends(get_session)]
) -> Product:
    result = await create_product(
        session=session, name=request.name, price=request.price, category_id=request.category_id
    )
    if result is None:
        raise HTTPException(status_code=404, detail="Category for this product not found")

    return result
