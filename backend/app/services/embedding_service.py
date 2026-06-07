"""
Embedding service abstraction.

Two backends:
  - "local"  → fastembed (BAAI/bge-small-en-v1.5, ONNX-based, no torch needed)
  - "openai" → text-embedding-3-small via OpenAI API

Both expose a consistent .embed(text) -> list[float] interface.
The embedder is cached as a module-level singleton (load once, reuse forever).
"""
import logging
from typing import Optional
from app.config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()


def build_decision_text(d: dict) -> str:
    """
    Concatenate all meaningful fields into a single string for embedding.
    More signal than just the title alone → better semantic matches.
    """
    parts = [
        d.get("title", ""),
        d.get("category", ""),
        d.get("decision", ""),
        d.get("reason", ""),
        d.get("alternatives", ""),
        " ".join(d.get("tags", []) or []),
    ]
    return " | ".join(p for p in parts if p).strip()


class LocalEmbedder:
    """fastembed backend — ONNX-based, no torch required, works offline after first download."""

    MODEL_NAME = "BAAI/bge-small-en-v1.5"

    def __init__(self):
        logger.info(f"Loading local embedder: {self.MODEL_NAME}")
        from fastembed import TextEmbedding
        self._model = TextEmbedding(self.MODEL_NAME)
        logger.info("Local embedder ready")

    def embed(self, text: str) -> list[float]:
        results = list(self._model.embed([text]))
        return results[0].tolist()


class OpenAIEmbedder:
    """OpenAI text-embedding-3-small backend."""

    MODEL = "text-embedding-3-small"

    def __init__(self):
        if not settings.openai_api_key:
            raise ValueError("OPENAI_API_KEY required for OpenAI embedding backend")
        import openai
        self._client = openai.OpenAI(api_key=settings.openai_api_key)
        logger.info("OpenAI embedder ready")

    def embed(self, text: str) -> list[float]:
        response = self._client.embeddings.create(input=text, model=self.MODEL)
        return response.data[0].embedding


# Module-level singleton
_embedder: Optional[LocalEmbedder | OpenAIEmbedder] = None


def get_embedder() -> LocalEmbedder | OpenAIEmbedder:
    global _embedder
    if _embedder is None:
        backend = settings.embedding_backend.lower()
        if backend == "openai":
            _embedder = OpenAIEmbedder()
        else:
            _embedder = LocalEmbedder()
    return _embedder
