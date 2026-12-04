# Test Cases & Verification Results — Info Query Master

All results below were directly observed from test runs executed after final code edits.

---

## 1. Automated Backend Unit & API Tests (`pytest`)
- **Command:** `.\.venv\Scripts\python.exe -m pytest -v`
- **Result:** **62 passed, 0 failed** (2.53s)

| Test Suite | Tests | Scope | Status |
| :--- | :--- | :--- | :--- |
| `tests/test_agents_and_analytics.py` | 5 | FAQ CSV extraction, 5-agent classification, clarification, confidence, analytics & `/api/v1/analytics` | **5/5 PASSED** |
| `tests/test_upload.py` | 13 | PDF/DOCX/TXT upload, MIME/extension checks, empty/oversized/corrupted files, sanitization, cleanup | **13/13 PASSED** |
| `tests/test_chunker.py` | 4 | Page-aware chunking, overlap, empty input | **4/4 PASSED** |
| `tests/test_context_builder.py` | 4 | Score threshold (`>=0.30`), max chunks, max chars, formatting | **4/4 PASSED** |
| `tests/test_embedding.py` | 3 | Missing API key error, mocked Gemini embeddings, batching | **3/3 PASSED** |
| `tests/test_llm.py` | 3 | Missing API key error, mocked Gemini generation, empty response guard | **3/3 PASSED** |
| `tests/test_vector_store.py` | 4 | FAISS add/search, persistence/reload, empty search, dimension mismatch | **4/4 PASSED** |
| `tests/test_search_api.py` | 6 | Search validation, indexing endpoint, 404 handling | **6/6 PASSED** |
| `tests/test_rag.py` | 2 | Grounded answer flow, low-score insufficient context fallback | **2/2 PASSED** |
| `tests/test_rag_api.py` | 4 | `/ask` validation bounds & response | **4/4 PASSED** |
| `tests/test_phase5.py` | 3 | VectorStoreFactory, `/metrics`, `/ask/stream` SSE | **3/3 PASSED** |
| `tests/test_document_management.py` | 4 | List, get, delete lifecycle | **4/4 PASSED** |
| `tests/test_health.py` | 3 | `/health`, `/api/v1/health`, `HEAD` | **3/3 PASSED** |
| `tests/test_cors.py` | 4 | Vercel/localhost CORS allowed, untrusted origin rejected | **4/4 PASSED** |

---

## 2. Static Analysis & Production Build Checks
- **Backend Linter (`flake8`):** `0` errors (`agents api app config middleware models services tests --max-line-length=100`).
- **Frontend ESLint (`npm run lint`):** `0` warnings, `0` errors.
- **Frontend TypeScript (`npx tsc --noEmit`):** `0` errors.
- **Frontend Production Build (`npm run build`):** Compiled cleanly; static/app routes `/` (51.5 kB) and `/settings` (4.79 kB) generated.

---

## 3. Live Multi-Domain End-to-End Evaluation (Real Gemini API + FAISS)
Executed against local FastAPI (`http://127.0.0.1:8000`) with `gemini-embedding-001` (3072d) and `gemini-3.5-flash-lite` across three synthetic domains in `sample_kb/`:

| Domain / Scenario | Sample File | Query | Query Type | Grounded | Confidence | Latency | Result |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Educational** | `educational_ml_notes.txt` | *"Compare FAISS vs Pinecone for vector search"* | `comparative` | `True` | `high` (`0.8386`) | 2715.4 ms | **PASS** (5 sources) |
| **Organizational Policy** | `org_remote_work_policy.txt` | *"How many days of annual paid leave do employees accrue per year?"* | `factual` | `True` | `medium` (`0.6901`) | 7978.9 ms | **PASS** (18 days cited) |
| **Technical FAQ CSV** | `technical_api_faq.csv` | *"How does workspace isolation work?"* | `factual` | `True` | `medium` (`0.6123`) | 1946.8 ms | **PASS** (`X-User-ID` cited) |
| **Multi-Turn Follow-Up** | `org_remote_work_policy.txt` | *"What about the carryover limit for it?"* (with prior turn) | `factual` | `True` | `medium` (`0.6282`) | 2076.5 ms | **PASS** (5 days carryover) |
| **Clarification** | *(Ambiguous)* | *"details"* | `ambiguous` | `False` | `low` (`0.0`) | 191.4 ms | **PASS** (`needs_clarification=True`) |
| **Knowledge Gap** | *(Out of Domain)* | *"What is the cafeteria lunch menu on Fridays?"* | `factual` | `False` | `low` (`0.0`) | 3522.9 ms | **PASS** (Refused + logged in `knowledge_gaps`) |
