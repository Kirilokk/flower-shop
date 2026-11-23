from datetime import UTC, datetime, timedelta

import jwt
import pytest
from fastapi import HTTPException
from fastapi.security import HTTPAuthorizationCredentials

from dependencies import get_current_admin
from settings import settings


def make_token(payload: dict, key: str | None = None, algorithm: str | None = None) -> str:
    return jwt.encode(
        payload,
        key or settings.jwt.secret_key,
        algorithm=algorithm or settings.jwt.algorithm,
    )


def in_minutes(minutes: int) -> datetime:
    return datetime.now(UTC) + timedelta(minutes=minutes)


def call(token: str) -> str:
    return get_current_admin(HTTPAuthorizationCredentials(scheme="Bearer", credentials=token))


def test_valid_token_returns_admin() -> None:
    token = make_token({"sub": "admin", "exp": in_minutes(5)})

    assert call(token) == "admin"


@pytest.mark.parametrize(
    "token",
    [
        pytest.param(make_token({"sub": "admin"}), id="no-exp"),
        pytest.param(make_token({"exp": in_minutes(5)}), id="no-sub"),
        pytest.param(make_token({"sub": "admin", "exp": in_minutes(-1)}), id="expired"),
        pytest.param(
            make_token({"sub": "admin", "exp": in_minutes(5)}, key="y" * 64), id="wrong-secret"
        ),
        pytest.param(
            jwt.encode({"sub": "admin", "exp": in_minutes(5)}, None, algorithm="none"),
            id="alg-none",
        ),
        pytest.param("not.a.jwt", id="garbage"),
    ],
)
def test_invalid_token_is_rejected(token: str) -> None:
    with pytest.raises(HTTPException) as exc_info:
        call(token)

    assert exc_info.value.status_code == 401
