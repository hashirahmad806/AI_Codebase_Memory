"""
ChromaDB vector store integration.

Architecture note: We use ChromaDB in persistent mode so embeddings survive
restarts. Each decision is stored with its full metadata so search results
can be returned without a secondary SQLite lookup.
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
        logger.info(f"ChromaDB initialized at {settings.chroma_persist_dir}")

    # ── Write ─────────────────────────────────────────────────────────────────

    def upsert(self, decision_id: str, embedding: list[float], metadata: dict) -> None:
        """Add or update a decision embedding."""
        # Chroma requires documents field; we store the decision text there too
        document = f"{metadata.get('title', '')} {metadata.get('decision', '')} {metadata.get('reason', '')}"
        self._collection.upsert(
            ids=[decision_id],
            embeddings=[embedding],
            documents=[document],
            metadatas=[{k: str(v) if not isinstance(v, str) else v
                        for k, v in metadata.items()}],
        )

    def delete(self, decision_id: str) -> None:
        """Remove a decision from the vector store."""
        try:
            self._collection.delete(ids=[decision_id])
        except Exception as e:
            logger.warning(f"Failed to delete {decision_id} from Chroma: {e}")

    # ── Query ─────────────────────────────────────────────────────────────────

    def query(
        self,
        query_embedding: list[float],
        top_k: int = 5,
        where: Optional[dict] = None,
    ) -> list[dict]:
        """
        Returns list of dicts: {id, score, metadata}
        Score is cosine distance (lower = more similar), we invert to similarity.
        """
        kwargs: dict = dict(
            query_embeddings=[query_embedding],
            n_results=min(top_k, max(1, self._collection.count())),
            include=["metadatas", "distances"],
        )
        if where:
            kwargs["where"] = where

        results = self._collection.query(**kwargs)

        output = []
        if not results["ids"] or not results["ids"][0]:
            return output

        for i, doc_id in enumerate(results["ids"][0]):
            distance = results["distances"][0][i]
            # Cosine distance → similarity score (0–1, higher is better)
            similarity = 1.0 - distance
            output.append({
                "id": doc_id,
                "score": round(similarity, 4),
                "metadata": results["metadatas"][0][i],
            })

        return output

    def count(self) -> int:
        return self._collection.count()


# Singleton
_store: Optional[ChromaVectorStore] = None


def get_vector_store() -> ChromaVectorStore:
    global _store
    if _store is None:
        _store = ChromaVectorStore()
    return _store
