import os
from collections.abc import AsyncIterator
from datetime import UTC, datetime, timedelta
from pathlib import Path

import jwt
import pytest
from alembic.config import Config
from argon2 import PasswordHasher
from dotenv import dotenv_values
from sqlalchemy import text
from sqlalchemy.engine import make_url
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine
from sqlalchemy.pool import NullPool
from sqlmodel.ext.asyncio.session import AsyncSession

from alembic import command

BACKEND_DIR = Path(__file__).resolve().parent.parent
ADMIN_PASSWORD = "test-password"

_dotenv = dotenv_values(BACKEND_DIR / ".env")
TEST_DB_URL = os.environ.get("TEST_DB_URL") or _dotenv.get("TEST_DB_URL")
_dev_db_url = os.environ.get("DB_URL") or _dotenv.get("DB_URL")


def _assert_safe_test_db(test_url: str, dev_url: str | None) -> None:
    test = make_url(test_url)
    if not (test.database or "").endswith("_test"):
        raise RuntimeError(
            f"TEST_DB_URL must point to a database named '*_test', got {test.database!r}"
        )
    if dev_url:
        dev = make_url(dev_url)
        if (dev.host, dev.port, dev.database) == (test.host, test.port, test.database):
            raise RuntimeError(
                "TEST_DB_URL must differ from DB_URL (refusing to wipe the dev database)"
            )


if TEST_DB_URL:
    _assert_safe_test_db(TEST_DB_URL, _dev_db_url)

os.environ["ENV"] = "dev"
# Without TEST_DB_URL the app still has to import; DB tests are skipped (see migrated_db)
os.environ["DB_URL"] = (
    TEST_DB_URL or "postgresql+psycopg://unused:unused@localhost:5432/unused_test"
)
os.environ["JWT__SECRET_KEY"] = "test-secret-" + "x" * 52
os.environ["JWT__ADMIN_PASSWORD_HASH"] = PasswordHasher().hash(ADMIN_PASSWORD)
os.environ["CORS_ORIGINS"] = '["http://localhost:5173"]'


@pytest.fixture(scope="session")
def migrated_db() -> None:
    """Build the test DB schema via Alembic; this also checks that migrations match the models."""
    if not TEST_DB_URL:
        pytest.skip("TEST_DB_URL is not set")

    config = Config(str(BACKEND_DIR / "alembic.ini"))
    config.set_main_option("script_location", str(BACKEND_DIR / "alembic"))
    command.upgrade(config, "head")


@pytest.fixture
async def clean_db(migrated_db: None) -> None:
    engine = create_async_engine(os.environ["DB_URL"], poolclass=NullPool)
    async with engine.begin() as conn:
        await conn.execute(text("TRUNCATE products, categories RESTART IDENTITY CASCADE"))
    await engine.dispose()


@pytest.fixture
async def client(clean_db: None):  # noqa: ANN201
    from httpx import ASGITransport, AsyncClient

    from db import get_session
    from main import app

    # Separate engine without a pool: connections must not outlive the test's event loop
    engine = create_async_engine(os.environ["DB_URL"], poolclass=NullPool)
    sessions = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

    async def override_session() -> AsyncIterator[AsyncSession]:
        async with sessions() as session:
            yield session

    app.dependency_overrides[get_session] = override_session
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as http:
        yield http
    app.dependency_overrides.clear()
    await engine.dispose()


@pytest.fixture
def admin_headers() -> dict[str, str]:
    from settings import settings

    token = jwt.encode(
        {"sub": "admin", "exp": datetime.now(UTC) + timedelta(minutes=5)},
        settings.jwt.secret_key,
        algorithm=settings.jwt.algorithm,
    )
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture(autouse=True)
def reset_login_rate_limiter() -> None:
    from rate_limit import login_rate_limiter

    login_rate_limiter.reset("127.0.0.1")  # client address used by ASGITransport
