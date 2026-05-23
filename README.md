# Todo App

A full-stack Todo list application with JWT authentication, built with FastAPI, React, and PostgreSQL.

## Stack

| Layer | Technology |
|-------|-----------|
| Backend | FastAPI, SQLAlchemy (async), asyncpg |
| Frontend | React 18, Vite, react-router-dom |
| Database | PostgreSQL (managed by Alembic migrations) |
| Auth | JWT (python-jose + passlib/bcrypt) |

## Project Structure

```
.
├── .env                        # environment variables (not committed)
├── backend/
│   ├── .venv/                  # Python virtual environment
│   ├── requirements.txt
│   ├── alembic.ini
│   ├── alembic/
│   │   ├── env.py
│   │   └── versions/
│   │       └── 0001_initial.py
│   └── app/
│       ├── main.py             # FastAPI app, middleware, router registration
│       ├── config.py           # pydantic-settings, reads .env
│       ├── database.py         # async engine, session factory, Base
│       ├── middleware.py       # X-Server-ID header injection
│       ├── dependencies.py     # get_db, get_current_user
│       ├── models/             # SQLAlchemy ORM models
│       ├── schemas/            # Pydantic v2 request/response schemas
│       ├── routers/            # auth.py, todos.py
│       └── services/           # auth_service.py, todo_service.py
└── frontend/
    ├── package.json
    ├── vite.config.js          # dev proxy: /auth /todos /health → localhost:8000
    └── src/
        ├── main.jsx
        ├── App.jsx             # routes
        ├── api/client.js       # fetch wrapper with Bearer token
        ├── context/AuthContext.jsx
        ├── components/
        │   ├── ProtectedRoute.jsx
        │   └── TodoItem.jsx
        └── pages/
            ├── LoginPage.jsx   # combined login/register
            └── TodoPage.jsx
```

## Prerequisites

- Python 3.9+
- Node.js 18+
- A PostgreSQL server with the target database already created

Create the database once on your PostgreSQL server:
```sql
CREATE DATABASE todoapp;
```

You can use docker to spin up a DB really easy:
```bash
docker run -d --name postgres \
  -e POSTGRES_DB=todo_db \
  -e POSTGRES_USER=demo \
  -e POSTGRES_PASSWORD=demo \
  -p 5432:5432 \
  postgres:16
```

## Setup

### 1. Configure environment

Edit `.env` at the project root:

```env
SERVER_ID=server-01

SECRET_KEY=<at-least-32-random-characters>
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60

DATABASE_URL=postgresql+asyncpg://user:password@host:5432/todo_db
ALEMBIC_DATABASE_URL=postgresql+psycopg2://user:password@host:5432/todo_db
```

`SERVER_ID` is returned as the `X-Server-ID` header on every response. Two database URLs are needed because FastAPI uses the async `asyncpg` driver while Alembic's migration runner is synchronous and uses `psycopg2`.

### 2. Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

### 3. Run migrations

Once the PostgreSQL server is reachable:

```bash
# from backend/ with .venv active
alembic upgrade head
```

To roll back all migrations:
```bash
alembic downgrade base
```

### 4. Start the backend

```bash
uvicorn app.main:app --reload --port 8000
```

- Interactive API docs: http://localhost:8000/docs
- Verify the header: `curl -si http://localhost:8000/health | grep X-Server-ID`

### 5. Frontend

```bash
cd frontend
npm install        # only needed once
npm run dev
```

App: http://localhost:5173

The Vite dev server proxies `/auth`, `/todos`, and `/health` to `localhost:8000`, so no CORS configuration is needed during development.

## API Reference

All todo endpoints require an `Authorization: Bearer <token>` header. Obtain a token via `/auth/login`.

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/auth/register` | No | Create a new account |
| `POST` | `/auth/login` | No | Returns a JWT access token |
| `GET` | `/todos` | Bearer | List all todos for the current user |
| `POST` | `/todos` | Bearer | Create a todo |
| `PUT` | `/todos/{id}` | Bearer | Update `title`, `description`, or `completed` |
| `DELETE` | `/todos/{id}` | Bearer | Delete a todo (returns 204) |
| `GET` | `/health` | No | Health check |

### Example flow

```bash
# Register
curl -s -X POST http://localhost:8000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"you@example.com","password":"secret"}'

# Login
TOKEN=$(curl -s -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"you@example.com","password":"secret"}' | python3 -c "import sys,json; print(json.load(sys.stdin)['access_token'])")

# Create a todo
curl -s -X POST http://localhost:8000/todos \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Buy milk"}'

# List todos
curl -s http://localhost:8000/todos \
  -H "Authorization: Bearer $TOKEN"
```

## Design Notes

- **No `create_all()`** — table creation is handled exclusively by Alembic. The app will refuse to start if the database is unreachable but will never modify the schema automatically.
- **`X-Server-ID` header** — injected by `ServerIDMiddleware` at the Starlette ASGI layer, so it appears on every response including 4xx/5xx errors. Set `expose_headers: ["X-Server-ID"]` in CORSMiddleware so browser JavaScript can read it cross-origin.
- **Middleware order** — `ServerIDMiddleware` is registered after `CORSMiddleware` in `main.py`. Starlette applies middleware in reverse registration order, so `ServerIDMiddleware` wraps the outermost layer and runs last on the response path, after CORS headers are already set.
- **Partial updates** — `PUT /todos/{id}` uses `model_dump(exclude_unset=True)`, so only fields included in the request body are written to the database.
- **User isolation** — all todo queries filter by `owner_id`, so users can only read or modify their own todos.
