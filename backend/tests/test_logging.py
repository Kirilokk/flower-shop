import logging
from collections.abc import Iterator

import pytest

from enums import EnvEnum
from logging_config import setup_logging


@pytest.fixture
def restore_root_logger() -> Iterator[None]:
    root = logging.getLogger()
    handlers, level = root.handlers[:], root.level
    yield
    root.handlers[:] = handlers
    root.setLevel(level)


@pytest.mark.parametrize(
    "env, level",
    [
        (EnvEnum.DEV, logging.DEBUG),
        (EnvEnum.STAGE, logging.INFO),
        (EnvEnum.PROD, logging.INFO),
    ],
)
def test_setup_logging_level_depends_on_env(
    restore_root_logger: None, env: EnvEnum, level: int
) -> None:
    setup_logging(env)

    assert logging.getLogger().level == level
    assert logging.getLogger("uvicorn.access").handlers == []
