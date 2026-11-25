from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from starlette.responses import JSONResponse

from errors import AppError
from logging_config import setup_logging
from routes.access import router as access_router
from routes.categories import router as categories_router
from routes.health import router as health_router
from routes.products import router as product_router
from settings import settings


def include_routes(application: FastAPI) -> None:
    """
    Include routes into application.

    Args:
        application: FastApi instance.
    """
    application.include_router(health_router)
    application.include_router(categories_router)
    application.include_router(access_router)
    application.include_router(product_router)


def add_middlewares(application: FastAPI) -> None:
    """
    Add middlewares to application.

    Args:
        application: FastApi instance.
    """
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_methods=["GET", "POST", "OPTIONS", "PUT", "DELETE"],
        allow_headers=["Authorization", "Content-Type"],
        expose_headers=["Retry-After"],
    )


def add_exception_handlers(application: FastAPI) -> None:
    """
    Add exception handlers to application.

    Args:
        application: FastApi instance.
    """

    @application.exception_handler(AppError)
    async def app_error_handler(_: Request, exc: AppError) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content={"detail": exc.detail, "code": exc.code},
            headers=exc.headers,
        )


def get_application() -> FastAPI:
    """
    Produce and set up FastApi instance.

    Returns:
        Configured application instance.
    """
    setup_logging(settings.env)

    application = FastAPI(title="Flower Shop API")

    add_middlewares(application)
    include_routes(application)
    add_exception_handlers(application)

    return application


app = get_application()


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, port=8000)
