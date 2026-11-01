from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel.ext.asyncio.session import AsyncSession
from starlette import status

from db import get_session
from dependencies import get_current_admin
from models import Product
from products_repository import create_product, delete_product, get_products, update_product
from schemas import ProductRequest, ProductUpdateRequest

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


@router.put("/products/{product_id}", dependencies=[Depends(get_current_admin)])
async def update_product_endpoint(
    product_id: int,
    request: ProductUpdateRequest,
    session: Annotated[AsyncSession, Depends(get_session)],
) -> Product:
    product = await update_product(
        session=session, product_id=product_id, name=request.name, price=request.price
    )
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")

    return product


@router.delete(
    "/products/{product_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(get_current_admin)],
)
async def delete_product_endpoint(
    product_id: int, session: Annotated[AsyncSession, Depends(get_session)]
) -> None:
    deleted = await delete_product(session=session, product_id=product_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Product not found")
