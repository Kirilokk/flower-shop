from http import HTTPStatus


class AppError(Exception):
    """Base API error"""

    status_code: HTTPStatus
    detail: str
    code: str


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
