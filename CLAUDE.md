# CLAUDE.md

This file gives Claude Code context about the project so it can assist effectively.

## Project Overview

A full-stack Todo app: FastAPI backend (Python 3.9), React/Vite frontend, PostgreSQL via Alembic migrations, JWT authentication. The backend injects an `X-Server-ID` response header (sourced from `.env`) on every response.

## Repository Layout

```
.env                            # secrets + config (never committed)
backend/
  .venv/                        # Python 3.9 virtualenv — activate before running anything
  requirements.txt
  alembic.ini
  alembic/env.py                # loads .env, sets ALEMBIC_DATABASE_URL, imports all models
  alembic/versions/0001_initial.py
  app/
    config.py                   # Settings via pydantic-settings; reads .env by absolute path
    database.py                 # async engine + AsyncSessionLocal + Base (no create_all)
    middleware.py               # ServerIDMiddleware — injects X-Server-ID on every response
    dependencies.py             # get_db (AsyncSession), get_current_user (JWT bearer)
    models/user.py              # User ORM model
    models/todo.py              # TodoItem ORM model
    schemas/auth.py             # UserRegister, UserLogin, Token, TokenData
    schemas/todo.py             # TodoCreate, TodoUpdate, TodoResponse
    services/auth_service.py    # bcrypt hashing, JWT creation, register/login logic
    services/todo_service.py    # CRUD with owner_id scoping
    routers/auth.py             # POST /auth/register, POST /auth/login
    routers/todos.py            # GET/POST /todos, PUT/DELETE /todos/{id}
    main.py                     # app factory, CORS + ServerIDMiddleware, router registration
frontend/
  vite.config.js                # proxies /auth /todos /health → localhost:8000
  src/api/client.js             # fetch wrapper; reads JWT from localStorage
  src/context/AuthContext.jsx   # token state + saveToken/logout
  src/components/ProtectedRoute.jsx
  src/components/TodoItem.jsx   # checkbox, inline-edit on click, delete
  src/pages/LoginPage.jsx       # combined login/register form
  src/pages/TodoPage.jsx        # todo list with add/toggle/edit/delete
```

## Environment Variables (`.env`)

| Variable | Used by | Purpose |
|----------|---------|---------|
| `SERVER_ID` | backend | Value of the `X-Server-ID` response header |
| `SECRET_KEY` | backend | JWT signing secret |
| `ALGORITHM` | backend | JWT algorithm (default: `HS256`) |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | backend | JWT TTL (default: `60`) |
| `DATABASE_URL` | FastAPI app | asyncpg DSN: `postgresql+asyncpg://...` |
| `ALEMBIC_DATABASE_URL` | Alembic only | psycopg2 DSN: `postgresql+psycopg2://...` |

## Running the Project

```bash
# Backend
cd backend
source .venv/bin/activate
uvicorn app.main:app --reload --port 8000

# Migrations (only when DB server is available)
alembic upgrade head

# Frontend
cd frontend
npm run dev          # http://localhost:5173
```

## Key Constraints

- **Python 3.9** — use `Optional[X]` and `List[X]` from `typing`, not `X | None` or `list[X]`. Files use `from __future__ import annotations` where needed.
- **No `Base.metadata.create_all()`** anywhere. Schema changes go through Alembic migrations in `alembic/versions/`.
- **Two DB DSNs** — `DATABASE_URL` uses `asyncpg` (async), `ALEMBIC_DATABASE_URL` uses `psycopg2` (sync). Both point to the same database.
- **Middleware order matters** — `ServerIDMiddleware` must be added after `CORSMiddleware` in `main.py`. Starlette wraps in reverse registration order, so the last-added middleware runs first on requests and last on responses.
- **Pydantic v2** — use `model_dump()` not `dict()`, `model_validate()` not `from_orm()`, and `model_config = {"from_attributes": True}` not `class Config: orm_mode = True`.
- **User isolation** — all todo DB queries filter by `owner_id = current_user.id`. Never expose another user's data.

## Adding a Migration

```bash
cd backend
source .venv/bin/activate
# after editing a model:
alembic revision --autogenerate -m "describe the change"
# review the generated file in alembic/versions/, then apply:
alembic upgrade head
```

## Common Commands

```bash
# Verify backend loads without a DB connection
cd backend && .venv/bin/python -c "from app.main import app; print([r.path for r in app.routes])"

# Install new Python package
cd backend && .venv/bin/pip install <package> && .venv/bin/pip freeze > requirements.txt

# Install new npm package
cd frontend && npm install <package>
```

## API Shape (quick reference)

```
POST /auth/register   body: {email, password}        → {id, email}
POST /auth/login      body: {email, password}        → {access_token, token_type}
GET  /todos           header: Authorization: Bearer  → [{id, title, description, completed, owner_id, created_at, updated_at}]
POST /todos           header: Bearer, body: {title, description?}   → TodoResponse
PUT  /todos/{id}      header: Bearer, body: {title?, description?, completed?} → TodoResponse
DELETE /todos/{id}    header: Bearer                 → 204
GET  /health                                         → {status: "ok"}
```

Every response includes `X-Server-ID: <SERVER_ID from .env>`.
