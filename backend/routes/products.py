from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from starlette import status

from db import get_session
from dependencies import get_current_admin
from models import Product
from products_repository import create_product
from schemas import ProductRequest

router = APIRouter(tags=["products"])


@router.post(
    "/products", status_code=status.HTTP_201_CREATED, dependencies=[Depends(get_current_admin)]
)
async def create_product_endpoint(
    request: ProductRequest, session: Annotated[AsyncSession, Depends(get_session)]
) -> Product:
    result = await create_product(
        session=session, name=request.name, price=request.price, category_id=request.category_id
    )
    if not result:
        raise HTTPException(status_code=404, detail="Category for this product not found")

    return result
