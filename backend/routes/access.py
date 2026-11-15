from datetime import UTC, datetime, timedelta

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from fastapi import APIRouter, HTTPException

from schemas import LoginRequest, TokenResponse
from settings import settings

router = APIRouter(tags=["auth"])
ph = PasswordHasher()


@router.post("/admin/login", response_model=TokenResponse)
def login(payload: LoginRequest) -> TokenResponse:

    try:
        ph.verify(settings.jwt.admin_password_hash, payload.password)
    except VerifyMismatchError as exp:
        raise HTTPException(status_code=401, detail="Invalid password") from exp

    expires_delta = datetime.now(UTC) + timedelta(
        minutes=settings.jwt.access_token_expiration_minutes
    )

    token = jwt.encode(
        payload={"sub": "admin", "exp": expires_delta},
        key=settings.jwt.secret_key,
        algorithm=settings.jwt.algorithm,
    )
    return TokenResponse(access_token=token)
