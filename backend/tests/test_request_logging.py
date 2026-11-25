import logging
from collections.abc import AsyncIterator

import pytest
from fastapi import FastAPI
from httpx import ASGITransport, AsyncClient

from main import app as main_app
from request_logging import RequestIdFilter, log_requests

app = FastAPI()
app.middleware("http")(log_requests)


@app.get("/ok")
async def ok() -> None:
    logging.getLogger("app.test").info("inside endpoint")


@app.get("/boom")
async def boom() -> None:
    raise RuntimeError("boom")


def http_client(application: FastAPI) -> AsyncClient:
    transport = ASGITransport(app=application, raise_app_exceptions=False)
    return AsyncClient(transport=transport, base_url="http://test")


@pytest.fixture
async def client() -> AsyncIterator[AsyncClient]:
    async with http_client(app) as http:
        yield http


@pytest.fixture
def logs(caplog: pytest.LogCaptureFixture) -> pytest.LogCaptureFixture:
    caplog.set_level(logging.INFO)
    caplog.handler.addFilter(RequestIdFilter())
    return caplog


def request_lines(logs: pytest.LogCaptureFixture) -> list[logging.LogRecord]:
    return [record for record in logs.records if record.name == "app.request"]


async def test_each_response_gets_a_new_request_id(client: AsyncClient) -> None:
    first = await client.get("/ok")
    second = await client.get("/ok")

    assert len(first.headers["X-Request-ID"]) == 8
    assert first.headers["X-Request-ID"] != second.headers["X-Request-ID"]


async def test_logs_method_path_status_without_query(
    client: AsyncClient, logs: pytest.LogCaptureFixture
) -> None:
    await client.get("/ok?token=secret", headers={"Authorization": "Bearer secret"})

    [line] = request_lines(logs)
    assert line.getMessage().startswith("GET /ok 200 ")
    assert "secret" not in "".join(r.getMessage() for r in request_lines(logs))


async def test_endpoint_logs_share_the_request_id(
    client: AsyncClient, logs: pytest.LogCaptureFixture
) -> None:
    response = await client.get("/ok")

    records = [r for r in logs.records if r.name in ("app.test", "app.request")]
    assert [r.request_id for r in records] == [response.headers["X-Request-ID"]] * 2


async def test_failed_request_is_logged_as_500(
    client: AsyncClient, logs: pytest.LogCaptureFixture
) -> None:
    response = await client.get("/boom")

    assert response.status_code == 500
    [line] = request_lines(logs)
    assert line.getMessage().startswith("GET /boom 500 ")


async def test_newline_in_path_cannot_forge_a_log_line(
    client: AsyncClient, logs: pytest.LogCaptureFixture
) -> None:
    await client.get("/x%0AFORGED")

    [line] = request_lines(logs)
    assert "\n" not in line.getMessage()


async def test_frontend_may_read_the_request_id() -> None:
    async with http_client(main_app) as http:
        response = await http.get("/health", headers={"Origin": "http://localhost:5173"})

    assert "X-Request-ID" in response.headers["Access-Control-Expose-Headers"]
