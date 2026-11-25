import logging
from datetime import UTC, datetime, timedelta

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from fastapi import APIRouter, HTTPException, Request

from rate_limit import login_rate_limiter
from schemas import LoginRequest, TokenResponse
from settings import settings

router = APIRouter(tags=["auth"])
ph = PasswordHasher()
logger = logging.getLogger("app.auth")


@router.post("/admin/login", response_model=TokenResponse)
def login(payload: LoginRequest, request: Request) -> TokenResponse:
    # TODO: replace with proxy address on nginx
    client_key = request.client.host if request.client else "unknown"
    login_rate_limiter.check(client_key)

    try:
        ph.verify(settings.jwt.admin_password_hash, payload.password)
    except VerifyMismatchError as exp:
        login_rate_limiter.register_failure(client_key)
        logger.warning("Failed login from %s", client_key)
        raise HTTPException(status_code=401, detail="Invalid password") from exp

    login_rate_limiter.reset(client_key)
    logger.info("Successful login from %s", client_key)

    expires_delta = datetime.now(UTC) + timedelta(
        minutes=settings.jwt.access_token_expiration_minutes
    )

    token = jwt.encode(
        payload={"sub": "admin", "exp": expires_delta},
        key=settings.jwt.secret_key,
        algorithm=settings.jwt.algorithm,
    )
    return TokenResponse(access_token=token)
