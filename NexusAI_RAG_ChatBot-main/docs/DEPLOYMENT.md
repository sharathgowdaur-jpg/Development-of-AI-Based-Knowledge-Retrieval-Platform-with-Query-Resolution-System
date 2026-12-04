# Deployment Architecture & Guide — Info Query Master

## 1. Production Topology

```mermaid
flowchart LR
    U["End User Browser"] -->|HTTPS| V["Vercel Global Edge CDN<br/>Next.js 15 Frontend<br/>(info-workspace)"]
    V -->|"REST + SSE (/api/v1/*)<br/>X-User-ID"| R["Render Web Service<br/>FastAPI + Uvicorn<br/>(nexusai-1xq9.onrender.com)"]
    R --> D["Render Persistent Disk (/data)<br/>Documents JSON + FAISS Index + Analytics"]
    R -->|HTTPS| G["Google Gemini AI Cloud<br/>gemini-embedding-001 & gemini-3.5-flash-lite"]
```

## 2. Frontend Deployment (Vercel)
- **Project:** `info-workspace` (`frontend/.vercel/project.json`)
- **Configuration:** Root `vercel.json` builds `frontend/` (`npm install`, `npm run build`, output `frontend/.next`).
- **Environment Variable:** `NEXT_PUBLIC_API_URL=https://nexusai-1xq9.onrender.com` (in `frontend/.env.production`).
- **Deploy Command:** `vercel --prod`

## 3. Backend Deployment (Render / Docker)
- **Configuration:** `render.yaml` deploys `backend/` (`pip install -r requirements.txt`, `uvicorn app.main:app --host 0.0.0.0 --port $PORT`).
- **Required Server-Side Env Vars:**
  - `GEMINI_API_KEY` (secret, server-side only)
  - `ALLOWED_ORIGINS` (Vercel production URL + localhost)
  - `DOCUMENTS_DIR=/data/stored_documents`
  - `VECTOR_STORE_DIR=/data/faiss_index`
  - `UPLOAD_DIR=/data/temp_uploads`
- **Important Note:** If the Render backend is running an older commit prior to the Sprint 8 upgrade, update `LLM_MODEL` to `gemini-3.5-flash-lite` and redeploy Render from the latest GitHub commit so `/api/v1/analytics`, CSV ingestion, and the 5-agent metadata are active in production.
