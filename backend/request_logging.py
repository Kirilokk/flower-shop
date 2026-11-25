import logging
import time
from contextvars import ContextVar
from uuid import uuid4

from fastapi import Request, Response
from starlette.middleware.base import RequestResponseEndpoint

REQUEST_ID_HEADER = "X-Request-ID"

request_id_var: ContextVar[str] = ContextVar("request_id", default="-")
logger = logging.getLogger("app.request")


class RequestIdFilter(logging.Filter):
    """Attach the current request id to every log record."""

    def filter(self, record: logging.LogRecord) -> bool:
        record.request_id = request_id_var.get()
        return True


async def log_requests(request: Request, call_next: RequestResponseEndpoint) -> Response:
    """
    Give the request an id and log its method, path, status and duration.

    Query string, body and headers are deliberately not logged: they may hold secrets.

    Args:
        request: Incoming request.
        call_next: Next handler in the middleware chain.

    Returns:
        The response with the request id header.
    """
    request_id = uuid4().hex[:8]
    # Not reset afterwards: each request runs in its own context, and an unhandled
    # exception is logged by the server after this function has already exited
    request_id_var.set(request_id)
    started = time.perf_counter()
    status_code = 500

    try:
        response = await call_next(request)
        status_code = response.status_code
        response.headers[REQUEST_ID_HEADER] = request_id
        return response
    finally:
        duration_ms = (time.perf_counter() - started) * 1000
        logger.info("%s %s %s %.0fms", request.method, request.url.path, status_code, duration_ms)
