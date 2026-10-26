from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.access import router as access_router
from routes.categories import router as categories_router
from routes.health import router as health_router
from routes.products import router as product_router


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
        allow_origins=["*"],
        allow_methods=["GET", "POST", "OPTIONS", "PUT", "DELETE"],
        allow_headers=["*"],
    )


def get_application() -> FastAPI:
    """
    Produce and set up FastApi instance.

    Returns:
        Configured application instance.
    """
    application = FastAPI(title="Flower Shop API")

    add_middlewares(application)
    include_routes(application)

    return application


app = get_application()


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, port=8000)
