FROM python:3.13-slim

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

COPY --from=ghcr.io/astral-sh/uv:0.10.4 /uv /uvx /bin/
ENV UV_PROJECT_ENVIRONMENT="/usr/local/"

WORKDIR /backend
COPY ./pyproject.toml ./uv.lock /backend/

RUN uv sync --no-default-groups --locked

COPY . /backend/

# Run as an unprivileged user: the app only needs to read its files
RUN useradd --system --no-create-home app
USER app

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
