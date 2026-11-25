import logging

from fastapi import Request, Response
from starlette.middleware.base import RequestResponseEndpoint
from starlette.responses import JSONResponse

from errors import AppError, InternalError

logger = logging.getLogger("app.error")


def error_response(error: AppError | type[AppError]) -> JSONResponse:
    """
    Render an API error in the common `{detail, code}` format.

    Args:
        error: Error instance or class.

    Returns:
        JSON response with the error status and headers.
    """
    return JSONResponse(
        status_code=error.status_code,
        content={"detail": error.detail, "code": error.code},
        headers=error.headers,
    )


async def catch_unhandled_errors(request: Request, call_next: RequestResponseEndpoint) -> Response:
    """
    Turn unexpected exceptions into a generic 500 and log the traceback.

    This must be a middleware inside CORSMiddleware: an `Exception` handler runs outside of it,
    so the browser would report a CORS error instead of the 500.

    Args:
        request: Incoming request.
        call_next: Next handler in the middleware chain.

    Returns:
        The normal response, or the generic error response.
    """
    try:
        return await call_next(request)
    except Exception:
        logger.exception("Unhandled error on %s %s", request.method, request.url.path)
        return error_response(InternalError)
