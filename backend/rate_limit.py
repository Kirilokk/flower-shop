import math
import threading
import time

from errors import TooManyLoginAttempts

MAX_FAILURES = 5
WINDOW_SECONDS = 15 * 60


class LoginRateLimiter:
    """
    Block a key (client IP) after too many failed logins within a time window.

    # ponytail: in-memory and per-process: resets on restart and is not shared between
    # workers. Switch to Redis (or slowapi) once there is more than one worker.
    """

    def __init__(self, max_failures: int = MAX_FAILURES, window: float = WINDOW_SECONDS) -> None:
        self._max_failures = max_failures
        self._window = window
        self._failures: dict[str, list[float]] = {}
        self._lock = threading.Lock()

    def _recent(self, key: str) -> list[float]:
        """Return failures inside the window, dropping stale ones (and empty keys)."""
        threshold = time.monotonic() - self._window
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
                # Розблокується, коли випаде невдача, що тримає кількість на межі
                unblock_at = recent[len(recent) - self._max_failures] + self._window
                raise TooManyLoginAttempts(
                    retry_after=max(1, math.ceil(unblock_at - time.monotonic()))
                )

    def register_failure(self, key: str) -> None:
        with self._lock:
            self._recent(key)
            self._failures.setdefault(key, []).append(time.monotonic())

    def reset(self, key: str) -> None:
        with self._lock:
            self._failures.pop(key, None)


login_rate_limiter = LoginRateLimiter()


if __name__ == "__main__":
    # Self-check: python rate_limit.py
    limiter = LoginRateLimiter(max_failures=2, window=10)
    clock = [1000.0]
    time.monotonic = lambda: clock[0]  # noqa: E731

    limiter.check("ip")
    limiter.register_failure("ip")
    limiter.check("ip")
    limiter.register_failure("ip")
    try:
        limiter.check("ip")
        raise AssertionError("must be blocked after 2 failures")
    except TooManyLoginAttempts as exc:
        assert exc.headers == {"Retry-After": "10"}, exc.headers

    clock[0] += 4
    try:
        limiter.check("ip")
    except TooManyLoginAttempts as exc:
        assert exc.headers == {"Retry-After": "6"}, exc.headers  # 4 s passed
    clock[0] -= 4
    limiter.check("other-ip")  # other keys are independent

    clock[0] += 11  # window passed
    limiter.check("ip")
    assert "ip" not in limiter._failures  # stale key cleaned up

    limiter.register_failure("ip")
    limiter.register_failure("ip")
    limiter.reset("ip")
    limiter.check("ip")  # success resets the counter
    print("ok")
