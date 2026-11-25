import logging
from collections.abc import AsyncIterator

import pytest
from httpx import ASGITransport, AsyncClient

from db import get_session
from main import app
from request_logging import RequestIdFilter

ORIGIN = "http://localhost:5173"


async def broken_session() -> None:
    raise RuntimeError("secret connection string")


@pytest.fixture
async def broken_client() -> AsyncIterator[AsyncClient]:
    """Client for the real app whose database dependency always fails."""
    app.dependency_overrides[get_session] = broken_session
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as http:
        yield http
    app.dependency_overrides.clear()


async def test_unexpected_error_returns_generic_json(broken_client: AsyncClient) -> None:
    response = await broken_client.get("/categories")

    assert response.status_code == 500
    assert response.json() == {"detail": "Internal server error", "code": "internal_error"}
    assert "secret" not in response.text


async def test_error_response_has_cors_and_request_id(broken_client: AsyncClient) -> None:
    response = await broken_client.get("/categories", headers={"Origin": ORIGIN})

    assert response.headers["Access-Control-Allow-Origin"] == ORIGIN
    assert response.headers["X-Request-ID"]


async def test_traceback_is_logged_once_with_the_request_id(
    broken_client: AsyncClient, caplog: pytest.LogCaptureFixture
) -> None:
    caplog.set_level(logging.INFO)
    caplog.handler.addFilter(RequestIdFilter())

    response = await broken_client.get("/categories")

    [error] = [record for record in caplog.records if record.exc_info]
    assert error.name == "app.error"
    assert error.request_id == response.headers["X-Request-ID"]
    assert "secret connection string" in str(error.exc_info[1])
