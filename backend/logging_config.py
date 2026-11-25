import logging.config

from enums import EnvEnum
from request_logging import RequestIdFilter

LOG_FORMAT = "%(asctime)s %(levelname)-8s [%(request_id)s] %(name)s: %(message)s"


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
            "filters": {"request_id": {"()": RequestIdFilter}},
            "handlers": {
                "stdout": {
                    "class": "logging.StreamHandler",
                    "stream": "ext://sys.stdout",
                    "formatter": "text",
                    "filters": ["request_id"],
                },
            },
            "root": {"handlers": ["stdout"], "level": "DEBUG" if env == EnvEnum.DEV else "INFO"},
            "loggers": {
                # Drop uvicorn's own handlers so its records use our format too
                "uvicorn": {"handlers": [], "propagate": True},
                "uvicorn.error": {"handlers": [], "propagate": True},
                # Replaced by the request logging middleware
                "uvicorn.access": {"handlers": [], "propagate": False},
            },
        }
    )
