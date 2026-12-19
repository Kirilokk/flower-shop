from http import HTTPStatus


class AppError(Exception):
    """Base API error"""

    status_code: HTTPStatus
    detail: str
    code: str
    headers: dict[str, str] | None = None


class CategoryHasProducts(AppError):
    """Category has products error"""

    status_code = HTTPStatus.CONFLICT
    code = "category_has_products"
    detail = "Cannot delete category while it has products inside"


class CategoryIsNotUnique(AppError):
    """Category is not unique error"""

    status_code = HTTPStatus.CONFLICT
    code = "category_is_not_unique"
    detail = "Category with the name already exists"


class CategoryNotFound(AppError):
    """Category not found error"""

    status_code = HTTPStatus.NOT_FOUND
    code = "category_not_found"
    detail = "Category not found"


class ProductNotFound(AppError):
    """Product not found error"""

    status_code = HTTPStatus.NOT_FOUND
    code = "product_not_found"
    detail = "Product not found"


class ProductIsNotUnique(AppError):
    """Product is not unique error"""

    status_code = HTTPStatus.CONFLICT
    code = "product_is_not_unique"
    detail = "Product with the name for this category already exists"


class TooManyLoginAttempts(AppError):
    """Too many failed login attempts error"""

    status_code = HTTPStatus.TOO_MANY_REQUESTS
    code = "too_many_login_attempts"
    detail = "Too many failed login attempts, try again later"

    def __init__(self, retry_after: int) -> None:
        """
        Args:
            retry_after: Seconds until the client may try again (sent as Retry-After).
        """
        super().__init__()
        self.headers = {"Retry-After": str(retry_after)}


class InternalError(AppError):
    """Unexpected server error"""

    status_code = HTTPStatus.INTERNAL_SERVER_ERROR
    code = "internal_error"
    detail = "Internal server error"


class DatabaseUnavailable(AppError):
    """Database does not answer"""

    status_code = HTTPStatus.SERVICE_UNAVAILABLE
    code = "database_unavailable"
    detail = "Database is unavailable"
