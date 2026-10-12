from datetime import UTC, datetime, timedelta

import jwt
from fastapi import APIRouter, HTTPException

from schemas import LoginRequest, TokenResponse
from settings import settings

router = APIRouter(tags=["auth"])


@router.post("/admin/login", response_model=TokenResponse)
def login(payload: LoginRequest) -> TokenResponse:
    if payload.password != settings.jwt.admin_password:
        raise HTTPException(status_code=401, detail="Invalid password")

    expires_delta = datetime.now(UTC) + timedelta(
        minutes=settings.jwt.access_token_expiration_minutes
    )

    token = jwt.encode(
        payload={"sub": "admin", "exp": expires_delta},
        key=settings.jwt.secret_key,
        algorithm=settings.jwt.algorithm,
    )
    return TokenResponse(access_token=token)
