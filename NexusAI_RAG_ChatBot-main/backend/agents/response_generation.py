"""Response Generation Agent: grounded synthesis, citations, and confidence."""

from typing import Iterator, List, Tuple

from models.rag import AskSource
from models.search import SearchResult
from services.context_builder import ContextBuilder
from services.llm import BaseLLMProvider
from services.prompts import RAG_SYSTEM_INSTRUCTION, build_rag_user_prompt


def compute_confidence(
    filtered_results: List[SearchResult], grounded: bool
) -> Tuple[float, str]:
    """Compute a transparent confidence score (0.0-1.0) and level."""
    if not grounded or not filtered_results:
        return 0.0, "low"

    top_scores = sorted(
        (max(0.0, min(1.0, r.score)) for r in filtered_results), reverse=True
    )[:3]
    avg_top = sum(top_scores) / len(top_scores)
    score = round(avg_top, 4)

    if score >= 0.72:
        level = "high"
    elif score >= 0.45:
        level = "medium"
    else:
        level = "low"
    return score, level


def to_ask_sources(filtered_results: List[SearchResult]) -> List[AskSource]:
    """Convert SearchResult items into AskSource citation objects."""
    sources: List[AskSource] = []
    for res in filtered_results:
        filename = res.metadata.get("filename", "Unknown Document")
        sources.append(
            AskSource(
                chunk_id=res.chunk_id,
                document_id=res.document_id,
                filename=filename,
                page_number=res.page_number,
                score=res.score,
                metadata=res.metadata,
                text_snippet=res.text,
            )
        )
    return sources


class ResponseGenerationAgent:
    """Generates context-grounded answers with citations and confidence scores."""

    name = "Response Generation Agent"

    def __init__(
        self,
        llm_provider: BaseLLMProvider,
        context_builder: ContextBuilder,
    ):
        self.llm_provider = llm_provider
        self.context_builder = context_builder

    def _build_prompt(
        self,
        question: str,
        filtered_results: List[SearchResult],
        history_block: str = "",
        query_type: str = "factual",
    ) -> str:
        context_text = self.context_builder.build_context(filtered_results)
        prompt = build_rag_user_prompt(question, context_text)
        guidance = ""
        if query_type == "procedural":
            guidance = "\nFORMAT HINT: Present steps in a clear numbered sequence.\n"
        elif query_type == "comparative":
            guidance = "\nFORMAT HINT: Highlight key similarities and differences clearly.\n"

        if history_block:
            return f"{history_block}\n\n{guidance}{prompt}"
        return f"{guidance}{prompt}"

    def generate(
        self,
        question: str,
        filtered_results: List[SearchResult],
        history_block: str = "",
        query_type: str = "factual",
    ) -> str:
        """Generate a synchronous grounded response."""
        prompt = self._build_prompt(
            question, filtered_results, history_block, query_type
        )
        return self.llm_provider.generate(
            prompt=prompt,
            system_instruction=RAG_SYSTEM_INSTRUCTION,
        )

    def generate_stream(
        self,
        question: str,
        filtered_results: List[SearchResult],
        history_block: str = "",
        query_type: str = "factual",
    ) -> Iterator[str]:
        """Stream grounded response tokens."""
        prompt = self._build_prompt(
            question, filtered_results, history_block, query_type
        )
        return self.llm_provider.generate_stream(
            prompt=prompt,
            system_instruction=RAG_SYSTEM_INSTRUCTION,
        )
