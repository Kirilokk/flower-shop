import logging
from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.exc import SQLAlchemyError
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from db import get_session
from errors import DatabaseUnavailable

logger = logging.getLogger("app.health")

router = APIRouter(tags=["health"])


@router.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/health/ready")
async def readiness_check(
    session: Annotated[AsyncSession, Depends(get_session)],
) -> dict[str, str]:
    try:
        await session.exec(select(1))
    except SQLAlchemyError as exc:
        logger.exception("Readiness check failed: database is unavailable")
        raise DatabaseUnavailable from exc
    return {"status": "ok"}
