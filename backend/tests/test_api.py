from conftest import ADMIN_PASSWORD
from httpx import AsyncClient
from sqlalchemy.exc import OperationalError

from db import get_session
from main import app

Headers = dict[str, str]


async def create_category(client: AsyncClient, headers: Headers, name: str = "Квіти") -> dict:
    response = await client.post("/categories", json={"name": name}, headers=headers)
    assert response.status_code == 201, response.text
    return response.json()


async def create_product(
    client: AsyncClient, headers: Headers, category_id: int, name: str = "Троянда"
):  # noqa: ANN201
    return await client.post(
        "/products",
        json={"name": name, "price": 1500, "category_id": category_id},
        headers=headers,
    )


# --- auth ---


async def test_login_with_correct_password_returns_token(client: AsyncClient) -> None:
    response = await client.post("/admin/login", json={"password": ADMIN_PASSWORD})

    assert response.status_code == 200
    assert response.json()["access_token"]


async def test_login_with_wrong_password_is_unauthorized(client: AsyncClient) -> None:
    response = await client.post("/admin/login", json={"password": "wrong"})

    assert response.status_code == 401


async def test_login_is_blocked_after_too_many_failures(client: AsyncClient) -> None:
    for _ in range(5):
        await client.post("/admin/login", json={"password": "wrong"})

    response = await client.post("/admin/login", json={"password": ADMIN_PASSWORD})

    assert response.status_code == 429
    assert response.json()["code"] == "too_many_login_attempts"
    assert int(response.headers["Retry-After"]) > 0


async def test_protected_route_without_token_is_rejected(client: AsyncClient) -> None:
    response = await client.post("/categories", json={"name": "Квіти"})

    assert response.status_code == 401


async def test_public_route_works_without_token(client: AsyncClient) -> None:
    response = await client.get("/categories")

    assert response.status_code == 200
    assert response.json() == []


# --- categories ---


async def test_create_category_with_token(client: AsyncClient, admin_headers: Headers) -> None:
    category = await create_category(client, admin_headers, "Квіти")

    assert category["name"] == "Квіти"


async def test_duplicate_category_is_conflict(client: AsyncClient, admin_headers: Headers) -> None:
    await create_category(client, admin_headers, "Квіти")

    response = await client.post("/categories", json={"name": "Квіти"}, headers=admin_headers)

    assert response.status_code == 409
    assert response.json()["code"] == "category_is_not_unique"


async def test_duplicate_category_is_case_insensitive(
    client: AsyncClient, admin_headers: Headers
) -> None:
    await create_category(client, admin_headers, "Троянди")

    response = await client.post("/categories", json={"name": "троянди"}, headers=admin_headers)

    assert response.status_code == 409


async def test_delete_category_with_products_is_conflict(
    client: AsyncClient, admin_headers: Headers
) -> None:
    category = await create_category(client, admin_headers)
    await create_product(client, admin_headers, category["id"])

    response = await client.delete(f"/categories/{category['id']}", headers=admin_headers)

    assert response.status_code == 409
    assert response.json()["code"] == "category_has_products"


# --- products ---


async def test_duplicate_product_in_same_category_is_conflict(
    client: AsyncClient, admin_headers: Headers
) -> None:
    category = await create_category(client, admin_headers)
    await create_product(client, admin_headers, category["id"], "Троянда")

    response = await create_product(client, admin_headers, category["id"], "ТРОЯНДА")

    assert response.status_code == 409
    assert response.json()["code"] == "product_is_not_unique"


async def test_same_product_name_in_other_category_is_allowed(
    client: AsyncClient, admin_headers: Headers
) -> None:
    first = await create_category(client, admin_headers, "Квіти")
    second = await create_category(client, admin_headers, "Подарунки")
    await create_product(client, admin_headers, first["id"], "Троянда")

    response = await create_product(client, admin_headers, second["id"], "Троянда")

    assert response.status_code == 201


async def test_create_product_in_missing_category_is_not_found(
    client: AsyncClient, admin_headers: Headers
) -> None:
    response = await create_product(client, admin_headers, category_id=999)

    assert response.status_code == 404
    assert response.json()["code"] == "category_not_found"


# --- health ---


async def test_readiness_is_ok_when_database_answers(client: AsyncClient) -> None:
    response = await client.get("/health/ready")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


async def test_readiness_is_503_when_database_is_down(client: AsyncClient) -> None:
    class BrokenSession:
        async def exec(self, _: object) -> None:
            raise OperationalError("SELECT 1", {}, Exception("connection refused"))

    app.dependency_overrides[get_session] = BrokenSession

    response = await client.get("/health/ready")

    assert response.status_code == 503
    assert response.json()["code"] == "database_unavailable"
