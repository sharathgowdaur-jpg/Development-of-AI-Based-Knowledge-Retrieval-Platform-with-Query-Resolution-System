"""Unit and API tests for FAQ CSV extraction, 5 AI agents, and query analytics."""

import tempfile
from unittest.mock import MagicMock

from fastapi.testclient import TestClient

from agents.query_understanding import QueryUnderstandingAgent
from app.main import app
from models.rag import AskRequest, ConversationTurn
from models.search import SearchResult
from services.analytics import QueryAnalyticsService
from services.extractor import CSVExtractor, get_extractor
from services.rag import RAGService
from tests.test_embedding import MockEmbeddingProvider
from tests.test_llm import MockLLMProvider

client = TestClient(app)


def test_csv_faq_extraction():
    """Verify CSVExtractor parses FAQ CSV rows into structured Q&A text."""
    with tempfile.NamedTemporaryFile(
        mode="w", suffix=".csv", delete=False, encoding="utf-8"
    ) as tmp:
        tmp.write("Question,Answer,Category\n")
        tmp.write("What is Info Query Master?,An AI RAG workspace.,Overview\n")
        tmp.write("Which formats are supported?,PDF DOCX TXT and CSV.,Features\n")
        tmp_path = tmp.name

    extractor = get_extractor("csv")
    assert isinstance(extractor, CSVExtractor)
    pages, meta = extractor.extract(tmp_path)
    assert len(pages) == 1
    assert "What is Info Query Master?" in pages[0].text
    assert "PDF DOCX TXT and CSV." in pages[0].text
    assert meta["row_count"] == 2
    assert meta["columns"] == ["Question", "Answer", "Category"]


def test_query_understanding_agent_classifications():
    """Verify QueryUnderstandingAgent classifies all 5 query categories."""
    agent = QueryUnderstandingAgent()

    assert agent.classify("Hello").query_type == "greeting"
    assert agent.classify("What is FAISS?").query_type == "factual"
    assert agent.classify("How to upload a PDF document?").query_type == "procedural"
    assert agent.classify("Compare FAISS vs Pinecone").query_type == "comparative"

    ambig = agent.classify("explain")
    assert ambig.query_type == "ambiguous"
    assert ambig.is_ambiguous is True

    pronoun_no_hist = agent.classify("Explain it", has_history=False)
    assert pronoun_no_hist.is_ambiguous is True

    followup_with_hist = agent.classify("Explain it", has_history=True)
    assert followup_with_hist.is_ambiguous is False
    assert followup_with_hist.is_follow_up is True


def test_multi_agent_clarification_and_confidence():
    """Verify ClarificationAgent triggers on ambiguous queries and confidence scores."""
    mock_embed = MockEmbeddingProvider(dimension=768)
    mock_llm = MockLLMProvider("Step 1: Upload a file. Step 2: Index it.")
    mock_vs = MagicMock()
    mock_vs.similarity_search.return_value = [
        SearchResult(
            chunk_id="c1",
            document_id="d1",
            chunk_index=0,
            score=0.85,
            text="Upload a file and click Index.",
            page_number=1,
            metadata={"filename": "guide.pdf"},
        )
    ]

    rag = RAGService(
        embedding_provider=mock_embed,
        vector_store=mock_vs,
        llm_provider=mock_llm,
    )

    # Ambiguous query triggers Clarification Agent
    clar_res = rag.answer_question(AskRequest(question="details", top_k=5))
    assert clar_res.needs_clarification is True
    assert clar_res.query_type == "ambiguous"
    assert clar_res.confidence_level == "low"
    assert any(t["agent"] == "Clarification Agent" for t in clar_res.agent_trace)

    # Procedural query with multi-turn history
    proc_res = rag.answer_question(
        AskRequest(
            question="How to index a document?",
            top_k=5,
            history=[
                ConversationTurn(role="user", content="Tell me about uploads"),
                ConversationTurn(role="assistant", content="You can upload PDFs."),
            ],
        )
    )
    assert proc_res.grounded is True
    assert proc_res.query_type == "procedural"
    assert proc_res.confidence_score == 0.85
    assert proc_res.confidence_level == "high"
    assert len(proc_res.agent_trace) >= 4


def test_query_analytics_and_knowledge_gap_detection():
    """Verify QueryAnalyticsService tracks unanswered & low-confidence gaps."""
    with tempfile.TemporaryDirectory() as tmpdir:
        log_file = f"{tmpdir}/query_logs.json"
        analytics = QueryAnalyticsService(log_path=log_file)

        analytics.record_query(
            user_id="u1",
            question="What is the leave policy?",
            query_type="factual",
            grounded=True,
            confidence_score=0.86,
            confidence_level="high",
            needs_clarification=False,
            retrieved_chunks=3,
        )
        analytics.record_query(
            user_id="u1",
            question="What is the dental reimbursement limit?",
            query_type="factual",
            grounded=False,
            confidence_score=0.0,
            confidence_level="low",
            needs_clarification=False,
            retrieved_chunks=0,
        )

        summary = analytics.get_summary(user_id="u1")
        assert summary["total_queries"] == 2
        assert summary["answered_queries"] == 1
        assert summary["unanswered_queries"] == 1
        assert len(summary["knowledge_gaps"]) == 1
        assert "dental" in summary["knowledge_gaps"][0]["question"].lower()


def test_analytics_endpoint():
    """Verify GET /api/v1/analytics returns valid schema."""
    res = client.get("/api/v1/analytics")
    assert res.status_code == 200
    data = res.json()
    assert "total_queries" in data
    assert "knowledge_gaps" in data
    assert "common_query_themes" in data
