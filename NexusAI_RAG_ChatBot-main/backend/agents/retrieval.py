"""Retrieval Agent: semantic search, relevance ranking, and context filtering."""

from dataclasses import dataclass
from typing import List, Optional

from models.search import SearchResult
from services.context_builder import ContextBuilder
from services.embedding import BaseEmbeddingProvider
from services.vector_store import BaseVectorStore


@dataclass
class RetrievalResult:
    """Output from the Retrieval Agent."""

    raw_count: int
    filtered_results: List[SearchResult]
    top_score: float
    avg_score: float


class RetrievalAgent:
    """Performs semantic vector search, relevance ranking, and filtering."""

    name = "Retrieval Agent"

    def __init__(
        self,
        embedding_provider: BaseEmbeddingProvider,
        vector_store: BaseVectorStore,
        context_builder: ContextBuilder,
    ):
        self.embedding_provider = embedding_provider
        self.vector_store = vector_store
        self.context_builder = context_builder

    def retrieve(
        self,
        query: str,
        top_k: int = 5,
        user_id: Optional[str] = None,
    ) -> RetrievalResult:
        """Embed query, search vector store, rank, and filter relevant chunks."""
        query_vector = self.embedding_provider.embed_query(query)
        raw_results = self.vector_store.similarity_search(
            query_vector, top_k=top_k, user_id=user_id
        )
        ranked_raw = sorted(raw_results, key=lambda r: r.score, reverse=True)
        filtered = self.context_builder.filter_results(ranked_raw)

        scores = [r.score for r in filtered]
        top_score = max(scores) if scores else 0.0
        avg_score = sum(scores) / len(scores) if scores else 0.0

        return RetrievalResult(
            raw_count=len(raw_results),
            filtered_results=filtered,
            top_score=round(top_score, 4),
            avg_score=round(avg_score, 4),
        )
