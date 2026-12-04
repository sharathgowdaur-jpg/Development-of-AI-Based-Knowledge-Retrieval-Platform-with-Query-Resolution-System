"""Telemetry and system metrics API router for Phase 5."""

import os
from typing import Any, Dict, List
from fastapi import APIRouter, Depends, status
from pydantic import BaseModel
from config.settings import settings
from middleware.user_context import get_current_user_id
from services.analytics import QueryAnalyticsService
from services.document_store import list_stored_documents

router = APIRouter(tags=["Metrics & Infrastructure"])


class MetricsResponse(BaseModel):
    """System status telemetry and vector store metrics."""

    service: str = "nexusai-api"
    vector_provider: str
    total_documents: int
    total_indexed_documents: int
    total_chunks_created: int
    total_embeddings_created: int
    storage_directory_exists: bool


@router.get(
    "/metrics",
    response_model=MetricsResponse,
    status_code=status.HTTP_200_OK,
    summary="Get system telemetry and vector store metrics",
)
async def get_metrics() -> MetricsResponse:
    """Retrieve operational telemetry and vector store metrics."""
    docs = list_stored_documents()
    total_docs = len(docs)
    total_indexed = sum(1 for d in docs if d.is_indexed)
    total_chunks = sum(d.chunks_created for d in docs)
    total_embeddings = sum(d.embeddings_created for d in docs)

    provider = settings.VECTOR_STORE_PROVIDER or "faiss"

    return MetricsResponse(
        service="nexusai-api",
        vector_provider=provider.lower(),
        total_documents=total_docs,
        total_indexed_documents=total_indexed,
        total_chunks_created=total_chunks,
        total_embeddings_created=total_embeddings,
        storage_directory_exists=os.path.exists(settings.DOCUMENTS_DIR),
    )


class AnalyticsResponse(BaseModel):
    """Query analytics and knowledge gap detection telemetry."""

    total_queries: int
    answered_queries: int
    unanswered_queries: int
    low_confidence_queries: int
    clarification_requests: int
    average_confidence: float
    query_type_breakdown: Dict[str, int]
    common_query_themes: List[Dict[str, Any]]
    knowledge_gaps: List[Dict[str, Any]]


@router.get(
    "/analytics",
    response_model=AnalyticsResponse,
    status_code=status.HTTP_200_OK,
    summary="Get query analytics and knowledge gap detection report",
)
async def get_analytics(
    user_id: str = Depends(get_current_user_id),
) -> AnalyticsResponse:
    """Retrieve query analytics, themes, and detected knowledge gaps."""
    service = QueryAnalyticsService()
    summary = service.get_summary(user_id=user_id)
    return AnalyticsResponse(**summary)
