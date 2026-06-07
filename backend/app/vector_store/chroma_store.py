"""
ChromaDB vector store integration.

Architecture note: ChromaDB runs in persistent mode so embeddings survive
server restarts. Each decision embedding is stored alongside its metadata
so quick metadata lookups don't need a secondary SQLite round-trip.
"""
import os
import logging
from typing import Optional
import chromadb
from chromadb.config import Settings as ChromaSettings
from app.config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()


class ChromaVectorStore:
    COLLECTION_NAME = "codebase_decisions"

    def __init__(self):
        os.makedirs(settings.chroma_persist_dir, exist_ok=True)
        self._client = chromadb.PersistentClient(
            path=settings.chroma_persist_dir,
            settings=ChromaSettings(anonymized_telemetry=False),
        )
        self._collection = self._client.get_or_create_collection(
            name=self.COLLECTION_NAME,
            metadata={"hnsw:space": "cosine"},
        )
        logger.info(
            f"ChromaDB ready at '{settings.chroma_persist_dir}' "
            f"({self._collection.count()} vectors)"
        )

    # ── Write ─────────────────────────────────────────────────────────────────

    def upsert(self, decision_id: str, embedding: list[float], metadata: dict) -> None:
        """Add or update a decision embedding in the collection."""
        document = (
            f"{metadata.get('title', '')} "
            f"{metadata.get('decision', '')} "
            f"{metadata.get('reason', '')}"
        )
        # Chroma requires all metadata values to be str | int | float | bool
        safe_meta = {
            k: str(v) if not isinstance(v, (str, int, float, bool)) else v
            for k, v in metadata.items()
        }
        self._collection.upsert(
            ids=[decision_id],
            embeddings=[embedding],
            documents=[document],
            metadatas=[safe_meta],
        )

    def delete(self, decision_id: str) -> None:
        try:
            self._collection.delete(ids=[decision_id])
        except Exception as e:
            logger.warning(f"Chroma delete failed for {decision_id}: {e}")

    # ── Query ─────────────────────────────────────────────────────────────────

    def query(
        self,
        query_embedding: list[float],
        top_k: int = 5,
        where: Optional[dict] = None,
    ) -> list[dict]:
        """
        Returns list of {id, score, metadata}.
        ChromaDB returns cosine *distance* (0 = identical, 2 = opposite).
        We convert to similarity: score = 1 - distance.
        """
        total = self._collection.count()
        if total == 0:
            return []

        kwargs: dict = dict(
            query_embeddings=[query_embedding],
            n_results=min(top_k, total),
            include=["metadatas", "distances"],
        )
        if where:
            kwargs["where"] = where

        results = self._collection.query(**kwargs)

        output = []
        for i, doc_id in enumerate(results["ids"][0]):
            distance = results["distances"][0][i]
            similarity = round(1.0 - distance, 4)
            output.append(
                {
                    "id": doc_id,
                    "score": similarity,
                    "metadata": results["metadatas"][0][i],
                }
            )
        return output

    def count(self) -> int:
        return self._collection.count()


# Module-level singleton
_store: Optional[ChromaVectorStore] = None


def get_vector_store() -> ChromaVectorStore:
    global _store
    if _store is None:
        _store = ChromaVectorStore()
    return _store
