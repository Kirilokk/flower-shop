import logging.config

from enums import EnvEnum

LOG_FORMAT = "%(asctime)s %(levelname)-8s %(name)s: %(message)s"
UVICORN_LOGGERS = ("uvicorn", "uvicorn.error", "uvicorn.access")


def setup_logging(env: EnvEnum) -> None:
    """
    Send all logs, including uvicorn's, to stdout in one text format.

    Args:
        env: Application environment; dev logs at DEBUG level, others at INFO.
    """
    logging.config.dictConfig(
        {
            "version": 1,
            "disable_existing_loggers": False,
            "formatters": {"text": {"format": LOG_FORMAT}},
            "handlers": {
                "stdout": {
                    "class": "logging.StreamHandler",
                    "stream": "ext://sys.stdout",
                    "formatter": "text",
                },
            },
            "root": {"handlers": ["stdout"], "level": "DEBUG" if env == EnvEnum.DEV else "INFO"},
            # Drop uvicorn's own handlers so its records use our format too
            "loggers": {name: {"handlers": [], "propagate": True} for name in UVICORN_LOGGERS},
        }
    )
