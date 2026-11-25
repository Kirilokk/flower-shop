import logging
import math
import threading
import time
from collections.abc import Callable

from errors import TooManyLoginAttempts

MAX_FAILURES = 5
WINDOW_SECONDS = 15 * 60

logger = logging.getLogger("app.auth")


class LoginRateLimiter:
    """
    Block a key (client IP) after too many failed logins within a time window.

    # ponytail: in-memory and per-process: resets on restart and is not shared between
    # workers. Switch to Redis (or slowapi) once there is more than one worker.
    """

    def __init__(
        self,
        max_failures: int = MAX_FAILURES,
        window: float = WINDOW_SECONDS,
        clock: Callable[[], float] = time.monotonic,
    ) -> None:
        """
        Args:
            max_failures: Failures within the window after which the key is blocked.
            window: Window length in seconds.
            clock: Monotonic time source in seconds (injectable for tests).
        """
        self._max_failures = max_failures
        self._window = window
        self._clock = clock
        self._failures: dict[str, list[float]] = {}
        self._lock = threading.Lock()

    def _recent(self, key: str) -> list[float]:
        """Return failures inside the window, dropping stale ones (and empty keys)."""
        threshold = self._clock() - self._window
        recent = [t for t in self._failures.get(key, []) if t > threshold]
        if recent:
            self._failures[key] = recent
        else:
            self._failures.pop(key, None)
        return recent

    def check(self, key: str) -> None:
        """
        Raise if the key has reached the failure limit.

        Raises:
            TooManyLoginAttempts: the limit is reached.
        """
        with self._lock:
            recent = self._recent(key)
            if len(recent) >= self._max_failures:
                # Unblocked once the failure that keeps the count at the limit expires
                unblock_at = recent[len(recent) - self._max_failures] + self._window
                retry_after = max(1, math.ceil(unblock_at - self._clock()))
                logger.warning("Blocked login from %s, retry after %ss", key, retry_after)
                raise TooManyLoginAttempts(retry_after=retry_after)

    def register_failure(self, key: str) -> None:
        with self._lock:
            self._recent(key)
            self._failures.setdefault(key, []).append(self._clock())

    def reset(self, key: str) -> None:
        with self._lock:
            self._failures.pop(key, None)


login_rate_limiter = LoginRateLimiter()
