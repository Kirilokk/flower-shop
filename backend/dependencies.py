from http import HTTPStatus
from typing import Annotated

import jwt
from fastapi import HTTPException, Security
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from settings import settings


def get_current_admin(
    token: Annotated[HTTPAuthorizationCredentials, Security(HTTPBearer())],
) -> str:
    try:
        payload = jwt.decode(
            jwt=token.credentials,
            key=settings.jwt.secret_key,
            algorithms=[settings.jwt.algorithm],
            options={"require": ["exp", "sub"]},
        )
    except jwt.InvalidTokenError as err:
        raise HTTPException(
            status_code=HTTPStatus.UNAUTHORIZED, detail="Invalid or expired token"
        ) from err

    return payload["sub"]
