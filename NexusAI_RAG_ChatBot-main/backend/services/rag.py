"""RAG orchestration service for Info Query Master (NexusAI)."""

from typing import Any, Dict, Iterator, Optional, Tuple

from agents.clarification import ClarificationAgent
from agents.conversation_memory import ConversationMemoryAgent
from agents.orchestrator import AgentOrchestrator
from agents.query_understanding import (
    CASUAL_GREETINGS,
    QueryUnderstandingAgent,
)
from agents.response_generation import ResponseGenerationAgent
from agents.retrieval import RetrievalAgent
from models.rag import AskRequest, AskResponse, AskSource
from services.context_builder import ContextBuilder
from services.embedding import BaseEmbeddingProvider, GeminiEmbeddingProvider
from services.llm import BaseLLMProvider, GeminiLLMProvider
from services.vector_store import BaseVectorStore
from services.vector_store_factory import get_vector_store

_SHARED_MEMORY_AGENT = ConversationMemoryAgent()


def is_casual_greeting(question: str) -> bool:
    """Check if question is a casual greeting or pleasantry."""
    clean = question.strip().lower().rstrip(".!?,")
    return clean in CASUAL_GREETINGS


class RAGService:
    """Orchestrates the five-agent RAG query resolution pipeline."""

    def __init__(
        self,
        embedding_provider: Optional[BaseEmbeddingProvider] = None,
        vector_store: Optional[BaseVectorStore] = None,
        llm_provider: Optional[BaseLLMProvider] = None,
        context_builder: Optional[ContextBuilder] = None,
    ):
        """Initialize RAGService and all five AI agents."""
        self.embedding_provider = (
            embedding_provider
            if embedding_provider is not None
            else GeminiEmbeddingProvider()
        )
        self.vector_store = (
            vector_store
            if vector_store is not None
            else get_vector_store()
        )
        self.llm_provider = (
            llm_provider
            if llm_provider is not None
            else GeminiLLMProvider()
        )
        self.context_builder = (
            context_builder
            if context_builder is not None
            else ContextBuilder()
        )

        self.query_agent = QueryUnderstandingAgent()
        self.memory_agent = _SHARED_MEMORY_AGENT
        self.clarification_agent = ClarificationAgent()
        self.retrieval_agent = RetrievalAgent(
            embedding_provider=self.embedding_provider,
            vector_store=self.vector_store,
            context_builder=self.context_builder,
        )
        self.generation_agent = ResponseGenerationAgent(
            llm_provider=self.llm_provider,
            context_builder=self.context_builder,
        )
        self.orchestrator = AgentOrchestrator(
            query_agent=self.query_agent,
            memory_agent=self.memory_agent,
            clarification_agent=self.clarification_agent,
            retrieval_agent=self.retrieval_agent,
            generation_agent=self.generation_agent,
        )
        self._last_stream_meta: Dict[str, Any] = {}

    def answer_question(self, request: AskRequest) -> AskResponse:
        """Process user question through the five-agent RAG pipeline."""
        return self.orchestrator.run(request)

    def answer_question_stream(
        self, request: AskRequest
    ) -> Tuple[list[AskSource], bool, Iterator[str]]:
        """Process user question returning citations and token stream."""
        sources, grounded, token_gen, meta = self.orchestrator.run_stream(
            request
        )
        self._last_stream_meta = meta
        return sources, grounded, token_gen
