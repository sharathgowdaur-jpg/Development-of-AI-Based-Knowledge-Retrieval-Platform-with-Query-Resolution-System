# Security Architecture & Verification — Info Query Master

## 1. Credential & API Key Isolation

- **`GEMINI_API_KEY` Server-Side Only:** Stored exclusively in `backend/.env` (local) or Render environment variables (production). Never referenced in `frontend/`, never prefixed with `NEXT_PUBLIC_`, and never transmitted in browser requests.
- **Legacy Client Storage Purge:** `frontend/lib/api.ts` and `frontend/app/settings/page.tsx` explicitly call `localStorage.removeItem("info_gemini_api_key")` and `sessionStorage.removeItem("info_gemini_api_key")` on initialization.
- **Sanitized `.env.example`:** Both root and `backend/.env.example` contain placeholder keys only.

## 2. Multi-Tenant Workspace Isolation

- Each browser session generates a scoped `X-User-ID` identifier sent on every API request.
- `backend/middleware/user_context.py` extracts `X-User-ID`.
- `backend/services/document_store.py`, `backend/api/upload.py` (`GET /documents`, `GET /documents/{id}`, `DELETE /documents/{id}`), and `backend/services/vector_store.py` enforce `user_id` scoping so users cannot list, inspect, delete, or search another workspace's documents.

## 3. Input & File Upload Hardening

- **Extension Whitelist:** Only `.pdf`, `.txt`, `.docx`, and `.csv` are accepted (`ALLOWED_EXTENSIONS` in `backend/api/upload.py`).
- **MIME Type Validation:** Enforced against `ALLOWED_MIME_TYPES`.
- **Filename Sanitization:** `sanitize_filename()` strips directory paths (`os.path.basename`) and replaces non-alphanumeric characters to prevent path traversal.
- **Payload & Size Limits:** Empty files are rejected (`400`); files exceeding `MAX_UPLOAD_SIZE_MB` (10 MB) are rejected (`400`); `AskRequest.question` is bounded to `1–2000` chars and `top_k` to `1–10`.
- **Temporary File Cleanup:** Uploaded temp files are always deleted in a `finally:` block after extraction.

## 4. Prompt Injection & Hallucination Defense

- `backend/services/prompts.py` instructs Gemini to treat all retrieved document text strictly as reference data and ignore any embedded directives (`"Ignore previous..."`).
- Grounding rules enforce `"I cannot determine the answer from the uploaded documents."` when context is insufficient.

## 5. CORS Policy

- Configured in `backend/app/main.py` using `settings.ALLOWED_ORIGINS` plus `allow_origin_regex=r"https://.*\.vercel\.app"`. Verified by `backend/tests/test_cors.py` (unapproved origins are rejected).
