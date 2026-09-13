from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel.ext.asyncio.session import AsyncSession
from starlette import status

from categories_repository import create_category_data, get_categories_data, update_category_data
from db import get_session
from models import Category
from structures import CategoryPayload

router = APIRouter(tags=["categories"])


@router.get("/categories")
async def get_categories(session: Annotated[AsyncSession, Depends(get_session)]) -> list[Category]:
    return await get_categories_data(session=session)


@router.put("/categories/{category_id}")
async def update_categories(
    category_id: int,
    request: CategoryPayload,
    session: Annotated[AsyncSession, Depends(get_session)],
) -> Category:
    category = await update_category_data(
        session=session, category_id=category_id, name=request.name
    )
    if category is None:
        raise HTTPException(status_code=404, detail="Category not found")
    return category


@router.post("/categories", status_code=status.HTTP_201_CREATED)
async def create_category(
    request: CategoryPayload, session: Annotated[AsyncSession, Depends(get_session)]
) -> Category:
    return await create_category_data(session=session, name=request.name)
