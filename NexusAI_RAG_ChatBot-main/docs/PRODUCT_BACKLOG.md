# Product Backlog — Info Query Master

**Project Title:** AI-Powered Intelligent Query Resolution System  
**Developer:** Sharath U R  

---

## MoSCoW Prioritization Framework

- **Must Have (M):** Critical requirements without which the system cannot fulfill its core Infosys Springboard objectives (document ingestion, RAG, 5 agents, citations, security).
- **Should Have (S):** High-value capabilities that significantly enhance usability and observability (voice STT/TTS, confidence tiers, query analytics, knowledge gap detection).
- **Could Have (C):** Desirable enhancements that improve polish and developer experience (PDF chat export, neon cursor micro-interactions, theme polish).
- **Won't Have (W) for Current Release:** Out-of-scope items deferred to future releases (e.g., OAuth SSO, multi-user shared workspaces, audio-file batch transcription).

---

## Complete Product Backlog

| Planned Sprint | Actual Sprint | User Story ID | User Story Description | MoSCoW Priority | Dependency | Assignee | Acceptance Criteria | Status | Verification Evidence |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Sprint 1 | Sprint 1 | `US-001` | As a user, I want a clean two-page Workspace (`/`) and Settings (`/settings`) UI so I can upload, chat, and configure without clutter. | Must Have | None | Sharath U R | Only `/` and `/settings` exist with bottom nav; legacy routes redirect to `/`. | Done | `frontend/app/page.tsx`, `frontend/app/settings/page.tsx`, `next.config.ts`, `next build` |
| Sprint 1 | Sprint 1 | `US-002` | As a system owner, I want `GEMINI_API_KEY` stored strictly server-side and workspaces isolated by `X-User-ID`. | Must Have | None | Sharath U R | Zero `NEXT_PUBLIC_` secrets; `X-User-ID` scopes documents & vectors; CORS blocks untrusted origins. | Done | `backend/config/settings.py`, `backend/middleware/user_context.py`, `test_cors.py` |
| Sprint 2 | Sprint 2 | `US-003` | As a user, I want to upload PDF, DOCX, TXT, and FAQ CSV files with validation so my knowledge base is ingested safely. | Must Have | `US-001` | Sharath U R | Valid PDF/DOCX/TXT/CSV extract text; empty/oversized/corrupted/unsupported files return HTTP 400. | Done | `backend/services/extractor.py`, `test_upload.py` (13/13), `test_csv_faq_extraction` |
| Sprint 2 | Sprint 2 | `US-004` | As a system, I want to chunk extracted text with overlap and generate Gemini embeddings so semantic context is preserved. | Must Have | `US-003` | Sharath U R | Chunks preserve `page_number` and `chunk_id` with 1000-char size and 150-char overlap. | Done | `backend/services/chunker.py`, `backend/services/embedding.py`, `test_chunker.py` (4/4) |
| Sprint 2 | Sprint 2 | `US-005` | As a system, I want to index and search vectors in FAISS (or Pinecone) so relevant passages are retrieved rapidly. | Must Have | `US-004` | Sharath U R | L2-normalized cosine similarity search returns top-K chunks scoped to `user_id`. | Done | `backend/services/vector_store.py`, `test_vector_store.py` (4/4) |
| Sprint 3 | Sprint 8* | `US-006` | As an AI system, I want a Query Understanding Agent to classify factual, procedural, comparative, and ambiguous queries. | Must Have | `US-005` | Sharath U R | `QueryUnderstandingAgent` classifies all 5 categories and detects follow-up pronouns. | Done | `backend/agents/query_understanding.py`, `test_query_understanding_agent_classifications` |
| Sprint 3 | Sprint 3/8* | `US-007` | As an AI system, I want a Retrieval Agent to rank and filter retrieved chunks by relevance threshold. | Must Have | `US-005`, `US-006` | Sharath U R | `RetrievalAgent` filters scores `< 0.30`, caps chunks/chars, and reports top/avg scores. | Done | `backend/agents/retrieval.py`, `test_context_builder.py` (4/4), `test_search_api.py` (6/6) |
| Sprint 4 | Sprint 4/8* | `US-008` | As a user, I want a Response Generation Agent to stream grounded Markdown answers with anti-hallucination rules. | Must Have | `US-007` | Sharath U R | Sync `/ask` and SSE `/ask/stream` return grounded answers or insufficient-context fallback. | Done | `backend/agents/response_generation.py`, `test_rag.py` (2/2), `test_phase5.py` |
| Sprint 4 | Sprint 4/8* | `US-009` | As an AI system, I want an Agent Orchestrator coordinating all agents and exposing an execution trace. | Must Have | `US-006`–`US-008` | Sharath U R | `AgentOrchestrator` runs Memory -> Query -> Clarification/Retrieval -> Generation and returns `agent_trace`. | Done | `backend/agents/orchestrator.py`, `test_multi_agent_clarification_and_confidence` |
| Sprint 5 | Sprint 8* | `US-010` | As a user, I want a Clarification Agent to ask targeted questions when my query is ambiguous or underspecified. | Must Have | `US-006` | Sharath U R | Brief/vague queries trigger `needs_clarification=True` with indexed document hints. | Done | `backend/agents/clarification.py`, `test_multi_agent_clarification_and_confidence` |
| Sprint 5 | Sprint 8* | `US-011` | As a user, I want a Conversation Memory Agent to remember recent turns so I can ask natural follow-up questions. | Must Have | `US-009` | Sharath U R | Frontend sends last 6 turns in `history`; backend resolves pronoun follow-ups for retrieval. | Done | `backend/agents/conversation_memory.py`, `eval_multidomain.py` follow-up test |
| Sprint 6 | Sprint 8* | `US-012` | As a user, I want browser-native Voice Input (STT) and Text-to-Speech (TTS) so I can interact hands-free. | Should Have | `US-001` | Sharath U R | Mic button uses Web Speech API STT; Listen/Stop button uses `speechSynthesis` TTS. | Done | `frontend/components/chat/rag-chat.tsx`, `npm run build` |
| Sprint 6 | Sprint 4/8* | `US-013` | As a user, I want to see source chunks, similarity scores, and confidence indicators for every answer. | Must Have | `US-008` | Sharath U R | Confidence badge (`HIGH`/`MEDIUM`/`LOW` + %), expandable Sources, and snippet modal render. | Done | `rag-chat.tsx`, `ReasoningDrawer.tsx`, `compute_confidence()` |
| Sprint 6 | Sprint 6 | `US-014` | As a user, I want to export my Q&A conversation with citations to a PDF document. | Could Have | `US-013` | Sharath U R | Client-side PDF generator exports formatted `Info_Chat_YYYY-MM-DD.pdf`. | Done | `frontend/lib/pdf-generator.ts` |
| Sprint 7 | Sprint 8* | `US-015` | As an admin/user, I want query analytics tracking answered, unanswered, and low-confidence queries plus themes. | Should Have | `US-009` | Sharath U R | `GET /api/v1/analytics` and `/settings` card display counts, avg confidence, and themes. | Done | `backend/services/analytics.py`, `test_analytics_endpoint`, `settings/page.tsx` |
| Sprint 7 | Sprint 8* | `US-016` | As an admin/user, I want knowledge gap detection listing unanswered/low-confidence topics so I know what docs to add. | Should Have | `US-015` | Sharath U R | Unanswered and insufficient-context queries appear in `knowledge_gaps`. | Done | `test_query_analytics_and_knowledge_gap_detection`, `eval_multidomain.py` |
| Sprint 8 | Sprint 8 | `US-017` | As a QA engineer, I want end-to-end validation across 3 knowledge domains and full security/lint/build checks. | Must Have | `US-001`–`US-016` | Sharath U R | 62/62 pytest, flake8, eslint, tsc, `next build`, and 3-domain live Gemini E2E pass. | Done | `docs/TEST_CASES.md`, `eval_multidomain.py` |
| Sprint 8 | Sprint 8 | `US-018` | As a developer, I want the verified project documented, pushed to GitHub, and live on Vercel. | Must Have | `US-017` | Sharath U R | `README.md`, `docs/*`, GitHub push, and live Vercel URL verified. | Done | `docs/DEPLOYMENT.md`, Vercel production URL |

*\*Note: Items marked `Sprint 8*` were planned for earlier sprints in the proposed roadmap and completed/integrated during the Sprint 8 final audit & remediation phase.*
