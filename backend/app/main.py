from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.middleware import ServerIDMiddleware
from app.routers import auth, todos

app = FastAPI(title="Todo API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Server-ID"],
)

# Added after CORSMiddleware so Starlette wraps it outermost,
# guaranteeing X-Server-ID appears on every response.
app.add_middleware(ServerIDMiddleware)

app.include_router(auth.router)
app.include_router(todos.router)


@app.get("/health")
async def health():
    return {"status": "ok"}
