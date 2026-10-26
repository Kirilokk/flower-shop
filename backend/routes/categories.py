from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel.ext.asyncio.session import AsyncSession
from starlette import status

from categories_repository import (
    create_category_data,
    delete_category_data,
    get_categories_data,
    get_category_data,
    update_category_data,
)
from db import get_session
from dependencies import get_current_admin
from errors import CategoryHasProducts
from models import Category
from schemas import CategoryRequest

router = APIRouter(tags=["categories"])


@router.get("/categories")
async def get_categories(session: Annotated[AsyncSession, Depends(get_session)]) -> list[Category]:
    return await get_categories_data(session=session)


@router.get("/categories/{category_id}")
async def get_category(
    category_id: int, session: Annotated[AsyncSession, Depends(get_session)]
) -> Category:
    category = await get_category_data(session=session, category_id=category_id)
    if category is None:
        raise HTTPException(status_code=404, detail="Category not found")
    return category


@router.put("/categories/{category_id}", dependencies=[Depends(get_current_admin)])
async def update_categories(
    category_id: int,
    request: CategoryRequest,
    session: Annotated[AsyncSession, Depends(get_session)],
) -> Category:
    category = await update_category_data(
        session=session, category_id=category_id, name=request.name
    )
    if category is None:
        raise HTTPException(status_code=404, detail="Category not found")
    return category


@router.post(
    "/categories", status_code=status.HTTP_201_CREATED, dependencies=[Depends(get_current_admin)]
)
async def create_category(
    request: CategoryRequest, session: Annotated[AsyncSession, Depends(get_session)]
) -> Category:
    return await create_category_data(session=session, name=request.name)


@router.delete(
    "/categories/{category_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(get_current_admin)],
)
async def delete_category(
    category_id: int, session: Annotated[AsyncSession, Depends(get_session)]
) -> None:
    try:
        deleted = await delete_category_data(session=session, category_id=category_id)
        if not deleted:
            raise HTTPException(status_code=404, detail="Category not found")
    except CategoryHasProducts as exc:
        raise HTTPException(
            status_code=409, detail="Cannot delete category while it has products inside"
        ) from exc
