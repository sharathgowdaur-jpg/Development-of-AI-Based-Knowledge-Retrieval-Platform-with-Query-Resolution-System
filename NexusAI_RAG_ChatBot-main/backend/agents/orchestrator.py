"""Multi-agent orchestrator coordinating all five AI agents."""

import time
from typing import Any, Dict, Iterator, List, Optional, Tuple

from agents.clarification import ClarificationAgent
from agents.conversation_memory import ConversationMemoryAgent
from agents.query_understanding import QueryUnderstandingAgent
from agents.response_generation import (
    ResponseGenerationAgent,
    compute_confidence,
    to_ask_sources,
)
from agents.retrieval import RetrievalAgent
from models.rag import AskRequest, AskResponse, AskSource
from services.analytics import QueryAnalyticsService
from services.document_store import list_stored_documents


class AgentOrchestrator:
    """Coordinates Query Understanding, Memory, Clarification, Retrieval, and Generation."""

    def __init__(
        self,
        query_agent: QueryUnderstandingAgent,
        memory_agent: ConversationMemoryAgent,
        clarification_agent: ClarificationAgent,
        retrieval_agent: RetrievalAgent,
        generation_agent: ResponseGenerationAgent,
        analytics_service: Optional[QueryAnalyticsService] = None,
    ):
        self.query_agent = query_agent
        self.memory_agent = memory_agent
        self.clarification_agent = clarification_agent
        self.retrieval_agent = retrieval_agent
        self.generation_agent = generation_agent
        self.analytics = analytics_service or QueryAnalyticsService()

    def _prepare_pipeline(
        self, request: AskRequest
    ) -> Dict[str, Any]:
        """Run Memory -> Query Understanding -> Clarification/Retrieval stages."""
        trace: List[Dict[str, Any]] = []
        user_id = request.user_id or "default_user"

        # 1. Conversation Memory Agent
        t0 = time.perf_counter()
        client_history = [
            {"role": t.role, "content": t.content}
            for t in (request.history or [])
        ]
        history = self.memory_agent.get_history(user_id, client_history)
        trace.append(
            {
                "agent": self.memory_agent.name,
                "detail": f"Loaded {len(history)} recent conversation turn(s).",
                "duration_ms": round((time.perf_counter() - t0) * 1000, 1),
            }
        )

        # 2. Query Understanding Agent
        t1 = time.perf_counter()
        classification = self.query_agent.classify(
            request.question, has_history=len(history) > 0
        )
        trace.append(
            {
                "agent": self.query_agent.name,
                "detail": (
                    f"Classified as '{classification.query_type}'"
                    + (" (follow-up)" if classification.is_follow_up else "")
                ),
                "duration_ms": round((time.perf_counter() - t1) * 1000, 1),
            }
        )

        # Handle casual greeting
        if classification.is_greeting:
            greeting_text = (
                "Hello! 👋 I am Nexus_Bot, your AI document intelligence assistant. "
                "How can I help you analyze your documents today?"
            )
            return {
                "mode": "greeting",
                "answer": greeting_text,
                "sources": [],
                "grounded": True,
                "query_type": "greeting",
                "confidence_score": 1.0,
                "confidence_level": "high",
                "needs_clarification": False,
                "trace": trace,
            }

        # 3. Clarification Agent (for ambiguous queries)
        if classification.is_ambiguous:
            t2 = time.perf_counter()
            docs = list_stored_documents(user_id=user_id)
            filenames = [d.filename for d in docs]
            clarification_text = self.clarification_agent.build_clarification(
                request.question, classification, available_filenames=filenames
            )
            trace.append(
                {
                    "agent": self.clarification_agent.name,
                    "detail": "Detected ambiguous query; generated targeted clarification.",
                    "duration_ms": round((time.perf_counter() - t2) * 1000, 1),
                }
            )
            return {
                "mode": "clarification",
                "answer": clarification_text,
                "sources": [],
                "grounded": False,
                "query_type": "ambiguous",
                "confidence_score": 0.0,
                "confidence_level": "low",
                "needs_clarification": True,
                "trace": trace,
            }

        # 4. Retrieval Agent
        t3 = time.perf_counter()
        retrieval_query = self.memory_agent.build_retrieval_query(
            request.question, history, classification.is_follow_up
        )
        retrieval = self.retrieval_agent.retrieve(
            retrieval_query, top_k=request.top_k, user_id=user_id
        )
        trace.append(
            {
                "agent": self.retrieval_agent.name,
                "detail": (
                    f"Retrieved {len(retrieval.filtered_results)} relevant chunk(s) "
                    f"from {retrieval.raw_count} candidate(s) "
                    f"(top score: {retrieval.top_score:.2f})."
                ),
                "duration_ms": round((time.perf_counter() - t3) * 1000, 1),
            }
        )

        if not retrieval.filtered_results:
            fallback = (
                "I couldn't find enough information in the uploaded "
                "documents to answer that question."
            )
            return {
                "mode": "unanswered",
                "answer": fallback,
                "sources": [],
                "grounded": False,
                "query_type": classification.query_type,
                "confidence_score": 0.0,
                "confidence_level": "low",
                "needs_clarification": False,
                "trace": trace,
            }

        sources = to_ask_sources(retrieval.filtered_results)
        conf_score, conf_level = compute_confidence(
            retrieval.filtered_results, grounded=True
        )
        history_block = self.memory_agent.format_history_block(history)

        return {
            "mode": "rag",
            "filtered_results": retrieval.filtered_results,
            "sources": sources,
            "grounded": True,
            "query_type": classification.query_type,
            "confidence_score": conf_score,
            "confidence_level": conf_level,
            "needs_clarification": False,
            "history_block": history_block,
            "trace": trace,
        }

    def run(self, request: AskRequest) -> AskResponse:
        """Execute the full multi-agent pipeline synchronously."""
        user_id = request.user_id or "default_user"
        prep = self._prepare_pipeline(request)
        trace = prep["trace"]

        if prep["mode"] != "rag":
            self._record(user_id, request.question, prep)
            return AskResponse(
                question=request.question,
                answer=prep["answer"],
                sources=prep["sources"],
                retrieved_chunks=len(prep["sources"]),
                grounded=prep["grounded"],
                query_type=prep["query_type"],
                confidence_score=prep["confidence_score"],
                confidence_level=prep["confidence_level"],
                needs_clarification=prep["needs_clarification"],
                agent_trace=trace,
            )

        t4 = time.perf_counter()
        answer_text = self.generation_agent.generate(
            question=request.question,
            filtered_results=prep["filtered_results"],
            history_block=prep["history_block"],
            query_type=prep["query_type"],
        )
        trace.append(
            {
                "agent": self.generation_agent.name,
                "detail": (
                    f"Synthesized grounded answer with {len(prep['sources'])} citation(s) "
                    f"({prep['confidence_level']} confidence)."
                ),
                "duration_ms": round((time.perf_counter() - t4) * 1000, 1),
            }
        )

        self.memory_agent.record_turn(user_id, request.question, answer_text)
        insufficient = (
            "cannot determine the answer from the uploaded documents"
            in answer_text.lower()
            or "couldn't find enough information in the uploaded documents"
            in answer_text.lower()
        )
        effective_grounded = not insufficient
        if insufficient:
            prep["grounded"] = False
            prep["confidence_score"] = 0.0
            prep["confidence_level"] = "low"
        self._record(user_id, request.question, prep)

        return AskResponse(
            question=request.question,
            answer=answer_text,
            sources=[] if insufficient else prep["sources"],
            retrieved_chunks=0 if insufficient else len(prep["sources"]),
            grounded=effective_grounded,
            query_type=prep["query_type"],
            confidence_score=prep["confidence_score"],
            confidence_level=prep["confidence_level"],
            needs_clarification=False,
            agent_trace=trace,
        )

    def run_stream(
        self, request: AskRequest
    ) -> Tuple[List[AskSource], bool, Iterator[str], Dict[str, Any]]:
        """Execute multi-agent pipeline returning citations, stream, and metadata."""
        user_id = request.user_id or "default_user"
        prep = self._prepare_pipeline(request)
        trace = prep["trace"]

        if prep["mode"] != "rag":
            self._record(user_id, request.question, prep)
            text = prep["answer"]

            def static_gen() -> Iterator[str]:
                yield text

            meta = {
                "query_type": prep["query_type"],
                "confidence_score": prep["confidence_score"],
                "confidence_level": prep["confidence_level"],
                "needs_clarification": prep["needs_clarification"],
                "agent_trace": trace,
            }
            return prep["sources"], prep["grounded"], static_gen(), meta

        trace.append(
            {
                "agent": self.generation_agent.name,
                "detail": (
                    f"Streaming grounded answer with {len(prep['sources'])} citation(s) "
                    f"({prep['confidence_level']} confidence)."
                ),
                "duration_ms": 0.0,
            }
        )
        self._record(user_id, request.question, prep)

        raw_stream = self.generation_agent.generate_stream(
            question=request.question,
            filtered_results=prep["filtered_results"],
            history_block=prep["history_block"],
            query_type=prep["query_type"],
        )

        def recording_stream() -> Iterator[str]:
            collected: List[str] = []
            for token in raw_stream:
                collected.append(token)
                yield token
            if collected:
                self.memory_agent.record_turn(
                    user_id, request.question, "".join(collected)
                )

        meta = {
            "query_type": prep["query_type"],
            "confidence_score": prep["confidence_score"],
            "confidence_level": prep["confidence_level"],
            "needs_clarification": False,
            "agent_trace": trace,
        }
        return prep["sources"], True, recording_stream(), meta

    def _record(
        self, user_id: str, question: str, prep: Dict[str, Any]
    ) -> None:
        try:
            self.analytics.record_query(
                user_id=user_id,
                question=question,
                query_type=prep["query_type"],
                grounded=prep["grounded"],
                confidence_score=prep["confidence_score"],
                confidence_level=prep["confidence_level"],
                needs_clarification=prep["needs_clarification"],
                retrieved_chunks=len(prep["sources"]),
            )
        except Exception:
            pass
