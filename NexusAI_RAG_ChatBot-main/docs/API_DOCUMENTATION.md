# API Documentation — Info Query Master

**Base URL (Local):** `http://127.0.0.1:8000`  
**Base URL (Production Render):** `https://nexusai-1xq9.onrender.com`  
**API Prefix:** `/api/v1` (all routers are also mounted at `/` for backward compatibility)  
**Workspace Isolation Header:** `X-User-ID: <workspace_session_id>` (defaults to `default_user`)

---

## 1. Health Check
- `GET /api/v1/health` | `HEAD /api/v1/health`
- **Response (`200 OK`):** `{"status": "healthy", "service": "nexusai-api"}`

## 2. Document Ingestion & Management
- `POST /api/v1/upload` — `multipart/form-data` with `file` (`.pdf`, `.docx`, `.txt`, `.csv`; max 10 MB). Returns `UploadResponse`.
- `GET /api/v1/documents` — Lists `IngestedDocumentSummary` items scoped to `X-User-ID`.
- `GET /api/v1/documents/{document_id}` — Returns `IngestedDocumentSummary` (enforces `X-User-ID` ownership).
- `DELETE /api/v1/documents/{document_id}` — Deletes stored document metadata (enforces `X-User-ID` ownership).
- `POST /api/v1/documents/{document_id}/index` — Chunks, embeds (`gemini-embedding-001`), and indexes into FAISS/Pinecone. Returns `IndexingResponse`.

## 3. Semantic Search
- `POST /api/v1/search` — Body: `{"query": "...", "top_k": 5}`. Returns ranked `SearchResult` items scoped to `X-User-ID`.

## 4. Multi-Agent RAG Query Resolution
- `POST /api/v1/ask`
  - **Request Body:**
    ```json
    {
      "question": "Compare FAISS vs Pinecone",
      "top_k": 5,
      "user_id": "usr_...",
      "history": [
        {"role": "user", "content": "..."},
        {"role": "assistant", "content": "..."}
      ]
    }
    ```
  - **Response (`200 OK`):** `AskResponse` including `answer`, `sources`, `retrieved_chunks`, `grounded`, `query_type`, `confidence_score`, `confidence_level`, `needs_clarification`, and `agent_trace`.
- `POST /api/v1/ask/stream`
  - **Response (`text/event-stream`):**
    1. `data: {"event": "metadata", "sources": [...], "retrieved_chunks": N, "grounded": true, "query_type": "...", "confidence_score": 0.84, "confidence_level": "high", "needs_clarification": false, "agent_trace": [...]}`
    2. `data: {"event": "token", "text": "..."}`
    3. `data: {"event": "done"}`

## 5. Telemetry & Query Analytics
- `GET /api/v1/metrics` — Returns `service`, `vector_provider`, `total_documents`, `total_indexed_documents`, `total_chunks_created`, `total_embeddings_created`, `storage_directory_exists`.
- `GET /api/v1/analytics` — Scoped to `X-User-ID`. Returns `total_queries`, `answered_queries`, `unanswered_queries`, `low_confidence_queries`, `clarification_requests`, `average_confidence`, `query_type_breakdown`, `common_query_themes`, and `knowledge_gaps`.
