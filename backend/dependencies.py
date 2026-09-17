from http import HTTPStatus
from typing import Annotated

from fastapi import HTTPException, Security
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import jwt

from settings import settings


def get_current_admin(
    token: Annotated[HTTPAuthorizationCredentials, Security(HTTPBearer())],
) -> str:
    try:
        payload = jwt.decode(
            jwt=token.credentials,
            key=settings.jwt.secret_key,
            algorithms=[settings.jwt.algorithm],
        )
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=HTTPStatus.UNAUTHORIZED, detail="Invalid or expired token")

    return payload["sub"]
