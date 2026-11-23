import pytest

from errors import TooManyLoginAttempts
from rate_limit import LoginRateLimiter


class FakeClock:
    def __init__(self) -> None:
        self.now = 1000.0

    def __call__(self) -> float:
        return self.now

    def advance(self, seconds: float) -> None:
        self.now += seconds


@pytest.fixture
def clock() -> FakeClock:
    return FakeClock()


@pytest.fixture
def limiter(clock: FakeClock) -> LoginRateLimiter:
    return LoginRateLimiter(max_failures=2, window=10, clock=clock)


def fail(limiter: LoginRateLimiter, times: int, key: str = "ip") -> None:
    for _ in range(times):
        limiter.register_failure(key)


def test_below_limit_is_allowed(limiter: LoginRateLimiter) -> None:
    fail(limiter, 1)

    limiter.check("ip")


def test_blocked_at_limit_with_retry_after(limiter: LoginRateLimiter) -> None:
    fail(limiter, 2)

    with pytest.raises(TooManyLoginAttempts) as exc_info:
        limiter.check("ip")

    assert exc_info.value.headers == {"Retry-After": "10"}


def test_retry_after_shrinks_as_time_passes(limiter: LoginRateLimiter, clock: FakeClock) -> None:
    fail(limiter, 2)
    clock.advance(4)

    with pytest.raises(TooManyLoginAttempts) as exc_info:
        limiter.check("ip")

    assert exc_info.value.headers == {"Retry-After": "6"}


def test_keys_are_independent(limiter: LoginRateLimiter) -> None:
    fail(limiter, 2, key="ip")

    limiter.check("other-ip")


def test_unblocked_after_window(limiter: LoginRateLimiter, clock: FakeClock) -> None:
    fail(limiter, 2)
    clock.advance(11)

    limiter.check("ip")


def test_reset_clears_failures(limiter: LoginRateLimiter) -> None:
    fail(limiter, 2)
    limiter.reset("ip")

    limiter.check("ip")


def test_blocked_attempts_do_not_extend_the_block(
    limiter: LoginRateLimiter, clock: FakeClock
) -> None:
    fail(limiter, 2)
    clock.advance(6)
    with pytest.raises(TooManyLoginAttempts):
        limiter.check("ip")  # blocked check must not register a new failure
    clock.advance(5)  # 11s after the first failures

    limiter.check("ip")
