import logging
from collections.abc import AsyncIterator

import pytest
from conftest import ADMIN_PASSWORD
from httpx import ASGITransport, AsyncClient, Response

from main import app
from request_logging import RequestIdFilter

CLIENT_IP = "127.0.0.1"


@pytest.fixture
def logs(caplog: pytest.LogCaptureFixture) -> pytest.LogCaptureFixture:
    caplog.set_level(logging.DEBUG)
    caplog.handler.addFilter(RequestIdFilter())
    return caplog


@pytest.fixture
async def http() -> AsyncIterator[AsyncClient]:
    # Login needs no database, so these tests run without TEST_DB_URL
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        yield client


async def log_in(http: AsyncClient, password: str) -> Response:
    return await http.post("/admin/login", json={"password": password})


def auth_records(logs: pytest.LogCaptureFixture) -> list[logging.LogRecord]:
    return [record for record in logs.records if record.name == "app.auth"]


def all_messages(logs: pytest.LogCaptureFixture) -> str:
    return "\n".join(record.getMessage() for record in logs.records)


async def test_failed_login_is_logged_without_the_password(
    http: AsyncClient, logs: pytest.LogCaptureFixture
) -> None:
    response = await log_in(http, "my-wrong-password")

    [record] = auth_records(logs)
    assert record.levelno == logging.WARNING
    assert record.getMessage() == f"Failed login from {CLIENT_IP}"
    assert record.request_id == response.headers["X-Request-ID"]
    assert "my-wrong-password" not in all_messages(logs)


async def test_successful_login_is_logged_without_secrets(
    http: AsyncClient, logs: pytest.LogCaptureFixture
) -> None:
    response = await log_in(http, ADMIN_PASSWORD)

    [record] = auth_records(logs)
    assert record.levelno == logging.INFO
    assert record.getMessage() == f"Successful login from {CLIENT_IP}"
    assert ADMIN_PASSWORD not in all_messages(logs)
    assert response.json()["access_token"] not in all_messages(logs)


async def test_blocked_login_is_logged(http: AsyncClient, logs: pytest.LogCaptureFixture) -> None:
    for _ in range(5):
        await log_in(http, "wrong")
    logs.clear()

    response = await log_in(http, "wrong")

    assert response.status_code == 429
    [record] = auth_records(logs)
    assert record.levelno == logging.WARNING
    assert record.getMessage() == (
        f"Blocked login from {CLIENT_IP}, retry after {response.headers['Retry-After']}s"
    )
