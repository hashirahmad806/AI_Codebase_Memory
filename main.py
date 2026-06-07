import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import get_settings
from app.db.database import init_db
from app.routes import decisions, memory

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-8s  %(name)s  %(message)s",
)
logger = logging.getLogger(__name__)
settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting Codebase Memory AI...")
    await init_db()
    logger.info("Database initialized")
    # Warm up embedder on startup
    try:
        from app.services.embedding_service import get_embedder
        get_embedder()
        logger.info("Embedding model ready")
    except Exception as e:
        logger.warning(f"Embedder warm-up failed: {e}")
    yield
    logger.info("Shutting down...")


app = FastAPI(
    title="Codebase Memory AI",
    description="Persistent memory layer for AI-powered IDEs",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(decisions.router, prefix="/api")
app.include_router(memory.router, prefix="/api")


@app.get("/api/health")
async def health():
    from app.vector_store.chroma_store import get_vector_store
    return {
        "status": "ok",
        "embedding_backend": settings.embedding_backend,
        "openai_configured": bool(settings.openai_api_key),
        "vector_store_count": get_vector_store().count(),
    }
