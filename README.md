# Flower Shop

A full-stack storefront for a garden and seed center: a public product catalog and a small admin panel for the owner. The UI is in Ukrainian.

I built it as a learning project to cover the whole path from a React component to a production deployment: API design, validation and error contracts, auth, tests, Docker, HTTPS, CI/CD, rollback and backups.

> **Status:** the site was deployed on a Hetzner VPS behind Nginx with Let's Encrypt, then deliberately torn down to stop the billing. The deployment code (Compose, Nginx config, deploy script, pipeline) stays in the repository as a reference.

## Features

**Storefront**
- Category catalog and category pages with products
- Mobile-first responsive layout, touch-friendly controls
- Custom animated 404 page
- Accessibility and SEO basics (semantic markup, meta/Open Graph, `robots.txt`); Lighthouse on a production build, mobile profile: Performance 99, Accessibility 100, SEO 100 on the home page

**Admin panel** (single owner, no customer accounts)
- Login with a JWT; the password is stored as an argon2 hash
- Create and delete categories and products (the API also supports updates)
- Field-level validation errors, toast notifications, double-submit protection

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, React Router |
| Backend | Python 3.13, FastAPI, SQLModel/SQLAlchemy (async), Alembic, PyJWT, argon2 |
| Database | PostgreSQL 18 |
| Tests | Vitest + Testing Library (frontend), pytest + httpx (backend, real PostgreSQL) |
| Delivery | Docker, Docker Compose, Nginx, GitHub Actions, GitHub Container Registry |
| Tooling | ESLint, Prettier, Ruff, uv, Husky |

## Architecture

```
browser ──► Nginx (TLS, static files, /api proxy) ──► FastAPI ──► PostgreSQL
              one origin, so no CORS in production
```

## Engineering notes

- **One error contract.** Business errors are `AppError` subclasses rendered as `{detail, code}`. The `code` is a stable contract that the frontend maps to messages; unexpected exceptions become a generic `500` with the traceback only in the logs.
- **Money is stored in kopecks** (integers), never floats.
- **Case-insensitive uniqueness** is enforced by the database (unique index on `lower(name)`), and violations are turned into `409`.
- **Login rate limiting** (5 failures per 15 minutes per IP). Nginx overwrites `X-Forwarded-For`, so a client cannot fake its address.
- **Request logging** with a request id (`X-Request-ID`), no query strings, bodies, passwords or tokens in logs.
- **Health checks:** `/health` (process is alive) and `/health/ready` (database answers, otherwise `503`).
- **Tests run against a real PostgreSQL** in CI; migrations are applied from scratch on every run, which also checks them.

## CI/CD

GitHub Actions, one workflow ([`.github/workflows/ci.yaml`](.github/workflows/ci.yaml)):

```
pull request ─► frontend (lint, format, tests, build) + backend (ruff, pytest with a Postgres service)
push to master ─► the same checks ─► build images ─► push to GHCR (tag = commit SHA) ─► deploy over SSH
```

- Images are built once in CI and tagged with the commit SHA, so a release is identifiable and a rollback is "run the previous tag".
- The deploy key can run only one script: `authorized_keys` pins it with `command="…/deploy.sh",restrict`, and the script validates the tag it receives. The registry token is passed over stdin and never stored on the server.
- The `deploy` job runs only when the repository variable `DEPLOY_ENABLED` is `'true'` (it needs a server and SSH secrets), so on a fork it is skipped.
- Rollback and database backup/restore were rehearsed; a dump was restored into a scratch database and compared with the original.

## Running locally

Requirements: Node 24, [uv](https://docs.astral.sh/uv/), PostgreSQL.

**Backend**

```bash
cd backend
cp .env.example .env
# fill JWT__SECRET_KEY (e.g. python -c "import secrets; print(secrets.token_urlsafe(48))")
# and JWT__ADMIN_PASSWORD_HASH (single quotes, it contains $):
uv run python -c "import getpass; from argon2 import PasswordHasher; print(PasswordHasher().hash(getpass.getpass()))"

# create the databases `flowershop` and `flowershop_test`, then:
uv sync
uv run alembic upgrade head
uv run uvicorn main:app --reload
```

**Frontend**

```bash
npm ci
echo "VITE_API_URL=http://localhost:8000" > .env.development
npm run dev
```

The admin panel is at `/admin/login`.

**Tests**

```bash
npm test                    # frontend
cd backend && uv run pytest # backend; database tests are skipped without TEST_DB_URL
```

`TEST_DB_URL` must point to a database whose name ends with `_test`: the tests truncate its tables.

## Deployment files

The Compose stack (`compose.yaml`), the frontend image (`Dockerfile`), the backend image (`backend/Dockerfile`) and `nginx/default.conf` are written for the production setup: `nginx/default.conf` expects Let's Encrypt certificates for a specific domain, so `docker compose up` will not work locally without adapting it. `deploy/deploy.sh` is the script the pipeline runs on the server.

## Project structure

```
src/            React app (pages, ui components, hooks, tests)
backend/        FastAPI app, repositories, Alembic migrations, tests
nginx/          Nginx config (TLS, API proxy, SPA fallback, caching)
deploy/         server-side deploy script
.github/        CI/CD workflows
```

## License

[MIT](LICENSE). The photo `public/orchid.webp` is not covered by this license.
