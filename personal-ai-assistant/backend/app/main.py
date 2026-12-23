from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_frontend_origins
from app.routes.chat import router as chat_router


app = FastAPI(
    title="Personal AI Assistant API",
    description="A small FastAPI backend for a personal AI chat application.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_frontend_origins(),
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

app.include_router(chat_router)


@app.get("/")
def root() -> dict[str, str]:
    return {"status": "ok", "message": "Personal AI Assistant API is running."}


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "healthy"}
