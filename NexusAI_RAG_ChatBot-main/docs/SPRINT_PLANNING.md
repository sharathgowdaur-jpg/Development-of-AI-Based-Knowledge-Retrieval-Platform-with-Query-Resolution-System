# Sprint Planning & Execution — Info Query Master

> **Note:** Sprints 1–8 represent the proposed 8-week Agile plan mapped to the four official milestones. "Actual Implementation" and "Testing Results" reflect verified codebase state and executed test runs.

---

## Milestone 1 — Week 1–2

### Sprint 1: Research, Requirement Analysis, Architecture Design & Agent Planning
- **Sprint Objective:** Define system architecture, security boundaries, two-page UI design, and multi-agent responsibilities.
- **User Stories:** `US-001`, `US-002`
- **Planned Tasks:** Analyze problem statement; design Next.js 15 + FastAPI architecture; define `X-User-ID` isolation and server-side `GEMINI_API_KEY` policy; plan 5-agent workflow.
- **Dependencies:** Official project specification, Google Gemini API access.
- **Acceptance Criteria:** Architecture & security design documented; health endpoint operational; two-page App Router skeleton (`/` and `/settings`) ready.
- **Deliverables:** `docs/ARCHITECTURE.md`, `backend/app/main.py`, `frontend/app/page.tsx`, `frontend/app/settings/page.tsx`.
- **Actual Implementation:** Completed (`app/main.py`, `config/settings.py`, `middleware/user_context.py`, two-page Next.js frontend).
- **Testing Results:** `test_health.py` (3/3 passed), `test_cors.py` (4/4 passed).
- **Defects Identified / Resolved:** None in Sprint 1 scope.
- **Sprint Status:** **Completed & Verified**

### Sprint 2: Document Ingestion, Extraction, Chunking, Embeddings & Vector Storage
- **Sprint Objective:** Build multi-format document ingestion (PDF, DOCX, TXT, FAQ CSV), recursive chunking, Gemini embeddings, and FAISS/Pinecone indexing.
- **User Stories:** `US-003`, `US-004`, `US-005`
- **Planned Tasks:** Implement `PDFExtractor`, `TXTExtractor`, `DOCXExtractor`, `CSVExtractor`; implement `TextChunker` (1000 chars, 150 overlap); integrate `GeminiEmbeddingProvider` and `FAISSVectorStore`.
- **Dependencies:** Sprint 1 architecture.
- **Acceptance Criteria:** All 4 formats extract cleanly; corrupted/empty/oversized files return HTTP 400; vectors persist and search accurately.
- **Deliverables:** `backend/services/extractor.py`, `backend/services/chunker.py`, `backend/services/embedding.py`, `backend/services/vector_store.py`, `backend/api/upload.py`.
- **Actual Implementation:** PDF/DOCX/TXT were pre-existing; **FAQ CSV (`CSVExtractor`)** was missing and implemented during final evaluation.
- **Testing Results:** `test_upload.py` (13/13 passed), `test_chunker.py` (4/4 passed), `test_vector_store.py` (4/4 passed), `test_csv_faq_extraction` (passed).
- **Defects Identified / Resolved:** `DEF-001` (missing CSV support — resolved), `DEF-002` (stale 768d local FAISS index vs 3072d `gemini-embedding-001` — resolved).
- **Sprint Status:** **Completed & Verified**

---

## Milestone 2 — Week 3–4

### Sprint 3: Query Understanding Agent & Retrieval Agent
- **Sprint Objective:** Classify user queries (`factual`, `procedural`, `comparative`, `ambiguous`, `greeting`) and perform ranked, threshold-filtered vector retrieval.
- **User Stories:** `US-006`, `US-007`
- **Planned Tasks:** Implement `QueryUnderstandingAgent` and `RetrievalAgent` with `ContextBuilder` (`min_relevance_score=0.30`, `max_chunks=5`).
- **Dependencies:** Sprint 2 vector indexing.
- **Acceptance Criteria:** Queries accurately classified; retrieved chunks ranked by cosine similarity and filtered below threshold.
- **Deliverables:** `backend/agents/query_understanding.py`, `backend/agents/retrieval.py`, `backend/services/context_builder.py`.
- **Actual Implementation:** Implemented dedicated `QueryUnderstandingAgent` and `RetrievalAgent` during final evaluation.
- **Testing Results:** `test_query_understanding_agent_classifications` (passed), `test_context_builder.py` (4/4 passed), `test_search_api.py` (6/6 passed).
- **Defects Identified / Resolved:** `DEF-003` (initial codebase had only `is_casual_greeting()` — resolved by implementing `QueryUnderstandingAgent` & `RetrievalAgent`).
- **Sprint Status:** **Completed & Verified**

### Sprint 4: Response Generation Agent, Source Attribution & Multi-Agent Orchestration
- **Sprint Objective:** Synthesize grounded answers with citations, SSE streaming, and coordinate agents via `AgentOrchestrator`.
- **User Stories:** `US-008`, `US-009`
- **Planned Tasks:** Implement `ResponseGenerationAgent` (sync + SSE streaming), `AgentOrchestrator`, and clickable source snippet modal.
- **Dependencies:** Sprint 3 agents.
- **Acceptance Criteria:** Grounded Markdown answers cite verified chunks; SSE streaming works end-to-end; hallucination guardrails enforced.
- **Deliverables:** `backend/agents/response_generation.py`, `backend/agents/orchestrator.py`, `backend/api/rag.py`.
- **Actual Implementation:** Core RAG + SSE existed; refactored into `ResponseGenerationAgent` + `AgentOrchestrator` with `agent_trace`.
- **Testing Results:** `test_rag.py` (2/2 passed), `test_rag_api.py` (4/4 passed), `test_phase5.py` (3/3 passed).
- **Defects Identified / Resolved:** `DEF-004` (deprecated `gemini-2.5-flash` returning HTTP 404 — updated to `gemini-3.5-flash-lite`).
- **Sprint Status:** **Completed & Verified**

---

## Milestone 3 — Week 5–6

### Sprint 5: Clarification Agent, Conversation Memory Agent & Multi-Turn Conversation
- **Sprint Objective:** Detect ambiguous queries for targeted clarification and preserve multi-turn conversational context.
- **User Stories:** `US-010`, `US-011`
- **Planned Tasks:** Implement `ClarificationAgent` and `ConversationMemoryAgent`; pass `history` from frontend to `/api/v1/ask` and `/api/v1/ask/stream`.
- **Dependencies:** Sprint 4 orchestrator.
- **Acceptance Criteria:** Ambiguous queries trigger clarification without hallucination; follow-up pronoun queries resolve using prior turns.
- **Deliverables:** `backend/agents/clarification.py`, `backend/agents/conversation_memory.py`, `frontend/components/chat/rag-chat.tsx`.
- **Actual Implementation:** Implemented both agents and wired `history` in `AskRequest` and `apiClient` during final evaluation.
- **Testing Results:** `test_multi_agent_clarification_and_confidence` (passed), E2E follow-up `"What about the carryover limit for it?"` resolved accurately.
- **Defects Identified / Resolved:** `DEF-005` (missing multi-turn `history` in API payload — resolved).
- **Sprint Status:** **Completed & Verified**

### Sprint 6: Voice Input, Text-to-Speech, Confidence Scoring & Citations
- **Sprint Objective:** Add browser-native Web Speech API STT/TTS, confidence indicators, and agent reasoning trace in the UI.
- **User Stories:** `US-012`, `US-013`, `US-014`
- **Planned Tasks:** Add Mic STT button and Listen/Stop TTS button in `rag-chat.tsx`; compute `confidence_score` and `confidence_level`; display confidence & query type badges and `agent_trace` in `ReasoningDrawer`.
- **Dependencies:** Sprint 5 multi-turn pipeline.
- **Acceptance Criteria:** Voice mic transcribes speech into input; TTS reads answers aloud; confidence tier (`HIGH`/`MEDIUM`/`LOW`) and sources render cleanly.
- **Deliverables:** Updated `rag-chat.tsx`, `ReasoningDrawer.tsx`, `response_generation.py`.
- **Actual Implementation:** Implemented during final evaluation while preserving the 2-page neon UI.
- **Testing Results:** `npm run lint`, `npx tsc --noEmit`, `npm run build` all passed. *(Note: live mic hardware capture requires interactive browser permission.)*
- **Defects Identified / Resolved:** `DEF-006` (missing STT/TTS and confidence badges — resolved).
- **Sprint Status:** **Completed & Verified**

---

## Milestone 4 — Week 7–8

### Sprint 7: Query Analytics, Unanswered Query Tracking & Knowledge Gap Detection
- **Sprint Objective:** Track query telemetry, common themes, low-confidence responses, and unanswered knowledge gaps.
- **User Stories:** `US-015`, `US-016`
- **Planned Tasks:** Implement `QueryAnalyticsService`, `GET /api/v1/analytics`, and Analytics dashboard card in `/settings`.
- **Dependencies:** Sprint 4–6 pipeline.
- **Acceptance Criteria:** Unanswered and low-confidence queries are logged as knowledge gaps; `/settings` displays analytics and themes.
- **Deliverables:** `backend/services/analytics.py`, `backend/api/metrics.py`, `frontend/app/settings/page.tsx`.
- **Actual Implementation:** Implemented during final evaluation, including detection of LLM `"cannot determine"` responses as knowledge gaps.
- **Testing Results:** `test_query_analytics_and_knowledge_gap_detection` (passed), `test_analytics_endpoint` (passed), E2E 3-domain analytics verified.
- **Defects Identified / Resolved:** `DEF-007` (LLM insufficient-context response initially marked `grounded=True` when cosine score >= 0.30 — resolved in `orchestrator.py`).
- **Sprint Status:** **Completed & Verified**

### Sprint 8: End-to-End 3-Domain Testing, Security, Documentation & Deployment
- **Sprint Objective:** Validate across 3 domains, harden security, complete documentation & README, push to GitHub, and deploy to Vercel.
- **User Stories:** `US-017`, `US-018`
- **Planned Tasks:** Run 3-domain E2E tests (Educational, Policy, Technical FAQ CSV); enforce `user_id` ownership on document GET/DELETE; write all `docs/*.md` and `README.md`; deploy to Vercel and verify live URL.
- **Dependencies:** Sprints 1–7.
- **Acceptance Criteria:** 62/62 backend tests pass; 0 lint/TS errors; production build succeeds; no secrets committed; live Vercel URL verified.
- **Deliverables:** `docs/*`, `README.md`, `sample_kb/*`, verified GitHub repo and Vercel deployment.
- **Actual Implementation:** Executed and verified.
- **Testing Results:** 62/62 `pytest`, `flake8` clean, `eslint` clean, `tsc` clean, `next build` clean, 3-domain E2E live Gemini evaluation passed.
- **Defects Identified / Resolved:** `DEF-008` (`GET/DELETE /documents/{id}` lacked `user_id` ownership check — resolved).
- **Sprint Status:** **Completed & Verified**
