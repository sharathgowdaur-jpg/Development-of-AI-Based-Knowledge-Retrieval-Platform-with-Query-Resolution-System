<div align="center">

<img src="NexusAI_RAG_ChatBot-main/frontend/app/icon.svg" alt="Info Query Master Logo" width="72" height="72" />

# INFO QUERY MASTER

### **Upload. Ask. Understand.**

**AI-Powered Intelligent Query Resolution System**  
*Developed as part of the Infosys Springboard project initiative.*

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-22D3EE?style=for-the-badge&logo=vercel&logoColor=0b090b)](https://info-workspace.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-15-0b090b?style=for-the-badge&logo=next.js&logoColor=22D3EE)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-033c20?style=for-the-badge&logo=fastapi&logoColor=34D399)](https://fastapi.tiangolo.com/)
[![Gemini AI](https://img.shields.io/badge/Google_Gemini-3.5_Flash_Lite-0b090b?style=for-the-badge&logo=google&logoColor=A78BFA)](https://ai.google.dev/)
[![FAISS](https://img.shields.io/badge/Vector_Store-FAISS_&_Pinecone-0b090b?style=for-the-badge&logo=python&logoColor=38BDF8)](https://github.com/facebookresearch/faiss)
[![License](https://img.shields.io/badge/License-MIT-FBBF24?style=for-the-badge)](NexusAI_RAG_ChatBot-main/LICENSE)

---

### Quick Access

[Live Demo](https://info-workspace.vercel.app) •
[Video Demo](#-project-demonstration) •
[Project Overview](NexusAI_RAG_ChatBot-main/docs/PROJECT_OVERVIEW.md) •
[Architecture](NexusAI_RAG_ChatBot-main/docs/ARCHITECTURE.md) •
[Features](#-features) •
[AI Agents](#-multi-agent-system) •
[Agile Development](NexusAI_RAG_ChatBot-main/docs/AGILE_DEVELOPMENT.md) •
[Sprint Planning](NexusAI_RAG_ChatBot-main/docs/SPRINT_PLANNING.md) •
[Product Backlog](NexusAI_RAG_ChatBot-main/docs/PRODUCT_BACKLOG.md) •
[Testing](NexusAI_RAG_ChatBot-main/docs/TEST_CASES.md) •
[Installation](#-installation-and-setup) •
[Documentation](NexusAI_RAG_ChatBot-main/docs/)

</div>

---

## Project Demonstration

Experience **Info Query Master** in action—from document ingestion and multi-agent RAG query resolution to source citations, voice input, and knowledge gap analytics.

- **Video Path:** [`NexusAI_RAG_ChatBot-main/docs/demo/Info-Query-Master-Demo.mp4`](NexusAI_RAG_ChatBot-main/docs/demo/Info-Query-Master-Demo.mp4)
- **Watch Full Demo Video:** [Info-Query-Master-Demo.mp4](https://github.com/sharathgowdaur-jpg/Development-of-AI-Based-Knowledge-Retrieval-Platform-with-Query-Resolution-System/raw/main/NexusAI_RAG_ChatBot-main/docs/demo/Info-Query-Master-Demo.mp4) *(8.3 MB, compressed web-ready MP4)*
- **Live Application:** [https://info-workspace.vercel.app](https://info-workspace.vercel.app)

<div align="center">

[![Info Query Master Demo Thumbnail](NexusAI_RAG_ChatBot-main/docs/demo/demo-thumbnail.png)](https://github.com/sharathgowdaur-jpg/Development-of-AI-Based-Knowledge-Retrieval-Platform-with-Query-Resolution-System/raw/main/NexusAI_RAG_ChatBot-main/docs/demo/Info-Query-Master-Demo.mp4)

*Click the thumbnail above to watch/download the full walkthrough video.*

### Quick Animated Preview

![Info Query Master Animated Preview](NexusAI_RAG_ChatBot-main/docs/demo/Info-Query-Master-Preview.gif)

</div>

---

## Project Overview

Organizations, students, and technical teams store critical knowledge across heterogeneous files—PDFs, Word documents, plain text notes, and FAQ spreadsheets. Traditional **keyword-based search** fails when users phrase questions differently from the document's exact wording, returns fragmented file hits instead of synthesized answers, and provides no verification or visibility into missing knowledge.

**Info Query Master** (*AI-Powered Intelligent Query Resolution System*) solves this by combining **Retrieval-Augmented Generation (RAG)** with a **five-agent orchestration pipeline** inside a modern two-page workspace (`/` Workspace and `/settings` Settings). Users upload documents, ask natural-language questions via text or voice, and receive grounded Markdown answers backed by clickable source citations, confidence scores, multi-turn memory, and knowledge gap analytics.

---

## Project Objectives

1. **Multi-Format Ingestion:** Extract and chunk PDF, DOCX, TXT, and FAQ CSV documents with page-level metadata.
2. **Semantic Vector Retrieval:** Index 3072-dimensional Gemini embeddings in FAISS (local CPU) or Pinecone (cloud serverless).
3. **Multi-Agent Intelligence:** Coordinate five specialized agents for query classification, retrieval, grounded synthesis, clarification, and conversation memory.
4. **Voice & Conversational Accessibility:** Provide browser-native Speech-to-Text (STT) and Text-to-Speech (TTS) with multi-turn context.
5. **Response Transparency:** Display source chunks, cosine similarity scores, confidence tiers (`HIGH` / `MEDIUM` / `LOW`), and agent execution traces.
6. **Knowledge Gap Analytics:** Track unanswered queries, low-confidence responses, and common query themes.

---

## Features

| Category | Capability | Description |
| :--- | :--- | :--- |
| **Ingestion** | Multi-Format Support | Upload **PDF**, **DOCX**, **TXT**, and **FAQ CSV** files (up to 10 MB) via drag-and-drop or `+` button. |
| **RAG Engine** | Semantic Vector Search | `RecursiveCharacterTextSplitter` (1000 chars, 150 overlap) + `gemini-embedding-001` + FAISS / Pinecone. |
| **Multi-Agent** | 5-Agent Orchestration | Query Understanding, Retrieval, Response Generation, Clarification, and Conversation Memory agents. |
| **Voice I/O** | Web Speech STT & TTS | Hands-free microphone input (`SpeechRecognition`) and answer playback (`speechSynthesis`). |
| **Transparency** | Citations & Confidence | Confidence tier badges, query type pills, expandable `Sources`, snippet modal, and `ReasoningDrawer`. |
| **Analytics** | Knowledge Gap Detection | Tracks answered vs. unanswered queries, common themes, and missing knowledge in `/settings`. |
| **Security** | Server-Side Secrets | `GEMINI_API_KEY` stays strictly server-side; `X-User-ID` isolates workspaces and vector searches. |
| **Export** | Zero-Dependency PDF | Export full Q&A conversations with verified citations to `Info_Chat_YYYY-MM-DD.pdf`. |

---

## Technology Stack

- **Frontend:** Next.js 15 (App Router), React 18, TypeScript 5.6, Tailwind CSS 3.4, Lucide Icons, `react-markdown`
- **Backend:** FastAPI, Python 3.10+, Uvicorn ASGI, Pydantic v2, `pypdf`, `python-docx`, `csv`
- **AI & RAG:** Google Gemini (`gemini-3.5-flash-lite`, `models/gemini-embedding-001`), LangChain Text Splitters, FAISS (`faiss-cpu`), Pinecone (optional cloud)
- **Testing & QA:** Pytest (62 tests), Flake8, ESLint, TypeScript `tsc`, Next.js production build
- **Deployment:** Vercel (Frontend Edge CDN) & Render (FastAPI + Persistent Disk)

---

## System Architecture

```mermaid
flowchart TB
    classDef client fill:#0f172a,stroke:#22D3EE,stroke-width:2px,color:#fff;
    classDef backend fill:#0f172a,stroke:#A78BFA,stroke-width:2px,color:#fff;
    classDef agents fill:#0f172a,stroke:#EC4899,stroke-width:2px,color:#fff;
    classDef db fill:#0f172a,stroke:#34D399,stroke-width:2px,color:#fff;
    classDef ai fill:#0f172a,stroke:#38BDF8,stroke-width:2px,color:#fff;

    subgraph CLIENT["1. Next.js 15 Client (Vercel)"]
        WS["Workspace (/)<br/>Upload • Chat • Voice STT/TTS • Citations"]:::client
        SET["Settings (/settings)<br/>Status • Workspace ID • Top-K • Analytics"]:::client
    end

    subgraph API["2. FastAPI Gateway (Render)"]
        MW["X-User-ID Context & CORS Middleware"]:::backend
        UP["Ingestion API (/upload, /documents, /index)"]:::backend
        ASK["RAG Streaming API (/ask, /ask/stream)"]:::backend
        ANA["Telemetry API (/metrics, /analytics)"]:::backend
    end

    subgraph AGENTS["3. Five-Agent Orchestration"]
        MEM["Conversation Memory Agent"]:::agents
        QU["Query Understanding Agent"]:::agents
        CL["Clarification Agent"]:::agents
        RET["Retrieval Agent"]:::agents
        GEN["Response Generation Agent"]:::agents
    end

    subgraph STORAGE["4. Vector & Persistence Layer"]
        FAISS["FAISS / Pinecone Vector Store"]:::db
        JSON["Document & Analytics JSON Store"]:::db
    end

    subgraph GEMINI["5. Google Gemini AI (Server-Side Only)"]
        EMB["gemini-embedding-001 (3072d)"]:::ai
        LLM["gemini-3.5-flash-lite"]:::ai
    end

    WS -->|HTTPS + X-User-ID| MW
    SET -->|HTTPS + X-User-ID| MW
    MW --> UP & ASK & ANA
    UP --> EMB --> FAISS
    UP --> JSON
    ASK --> MEM --> QU
    QU -->|Ambiguous| CL
    QU -->|Clear| RET --> FAISS
    RET --> GEN --> LLM
    GEN --> ANA --> JSON
```

---

## RAG Pipeline

1. **Extraction:** `PDFExtractor`, `TXTExtractor`, `DOCXExtractor`, and `CSVExtractor` parse uploaded files with page numbers and metadata.
2. **Chunking:** `TextChunker` splits text into 1,000-character chunks with 150-character overlap.
3. **Embedding & Indexing:** `GeminiEmbeddingProvider` (`models/gemini-embedding-001`, 3072d) vectors are L2-normalized and stored in `FAISSVectorStore` (`IndexFlatIP`) or `PineconeVectorStore` tagged with `user_id`.
4. **Retrieval & Grounding:** `RetrievalAgent` retrieves top-K passages (`score >= 0.30`), `ResponseGenerationAgent` synthesizes Markdown answers constrained to `<context>` blocks, and attaches `AskSource` citations + confidence scores.

---

## Multi-Agent System

| Agent | File | Responsibility | Inputs | Outputs | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Query Understanding Agent** | `backend/agents/query_understanding.py` | Classifies `factual`, `procedural`, `comparative`, `ambiguous`, `greeting` & follow-ups | `question`, `has_history` | `QueryClassification` | **Verified** |
| **Retrieval Agent** | `backend/agents/retrieval.py` | Embeds query, searches vector store, ranks & filters chunks | `retrieval_query`, `top_k`, `user_id` | `RetrievalResult` | **Verified** |
| **Response Generation Agent** | `backend/agents/response_generation.py` | Generates grounded answers (sync/SSE) + confidence score/tier | `question`, `filtered_results`, `history_block` | Grounded answer, `sources`, `confidence` | **Verified** |
| **Clarification Agent** | `backend/agents/clarification.py` | Detects ambiguous queries and asks targeted clarification | `question`, `QueryClassification`, filenames | Clarification prompt | **Verified** |
| **Conversation Memory Agent** | `backend/agents/conversation_memory.py` | Maintains 6-turn context and resolves follow-up references | `user_id`, `history` | Contextualized query & history block | **Verified** |

---

## Agile Development & Sprint Progress

Info Query Master follows a structured **four-milestone, eight-week proposed Agile roadmap** (eight 1-week sprints). See [AGILE_DEVELOPMENT.md](NexusAI_RAG_ChatBot-main/docs/AGILE_DEVELOPMENT.md), [SPRINT_PLANNING.md](NexusAI_RAG_ChatBot-main/docs/SPRINT_PLANNING.md), and [PRODUCT_BACKLOG.md](NexusAI_RAG_ChatBot-main/docs/PRODUCT_BACKLOG.md) for full details.

| Milestone | Sprint | Focus | Verified Backlog Items | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Milestone 1 (Wk 1–2)** | Sprint 1 | Architecture, security design, two-page UI | `US-001`, `US-002` (2/2) | **100% Verified** |
| **Milestone 1 (Wk 1–2)** | Sprint 2 | PDF/DOCX/TXT/CSV ingestion, chunking, embeddings, FAISS | `US-003`, `US-004`, `US-005` (3/3) | **100% Verified** |
| **Milestone 2 (Wk 3–4)** | Sprint 3 | Query Understanding Agent & Retrieval Agent | `US-006`, `US-007` (2/2) | **100% Verified** |
| **Milestone 2 (Wk 3–4)** | Sprint 4 | Response Generation Agent, citations, orchestration | `US-008`, `US-009` (2/2) | **100% Verified** |
| **Milestone 3 (Wk 5–6)** | Sprint 5 | Clarification Agent, Memory Agent, multi-turn chat | `US-010`, `US-011` (2/2) | **100% Verified** |
| **Milestone 3 (Wk 5–6)** | Sprint 6 | Voice STT/TTS, confidence scoring, citations, PDF export | `US-012`, `US-013`, `US-014` (3/3) | **100% Verified** |
| **Milestone 4 (Wk 7–8)** | Sprint 7 | Query analytics & knowledge gap detection | `US-015`, `US-016` (2/2) | **100% Verified** |
| **Milestone 4 (Wk 7–8)** | Sprint 8 | 3-domain E2E QA, security, docs, Vercel deploy | `US-017`, `US-018` (2/2) | **100% Verified** |

---

## Testing and Quality Assurance

- **Unit & API Testing (`pytest`):** **62/62 passed** in `2.53s` (including `test_agents_and_analytics.py`, `test_upload.py`, `test_rag.py`, `test_vector_store.py`, `test_cors.py`).
- **Lint & Type Safety:** `flake8` (0 errors), `npm run lint` (0 errors), `npx tsc --noEmit` (0 errors), `npm run build` (clean).
- **Multi-Domain E2E Verification:** Tested live against Gemini (`gemini-embedding-001` + `gemini-3.5-flash-lite`) across `sample_kb/` (Educational ML Notes, Organizational Remote Work Policy, Technical API FAQ CSV), including multi-turn follow-ups, ambiguous query clarification, and out-of-domain knowledge gap logging.
- **Untested / Interactive Items:** Live microphone hardware capture (`SpeechRecognition`) and interactive browser screenshots require an interactive browser session with microphone/DevTools permissions.

---

## Installation and Setup

### Prerequisites
- **Node.js** 18+
- **Python** 3.10+
- **Google Gemini API Key** (server-side only)

### 1. Backend Setup
```bash
cd NexusAI_RAG_ChatBot-main/backend
python -m venv .venv
# Windows: .venv\Scripts\activate  |  macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # Add your GEMINI_API_KEY
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### 2. Frontend Setup
```bash
cd NexusAI_RAG_ChatBot-main/frontend
npm install
cp .env.example .env.local   # Set NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
npm run dev
```
Open **http://localhost:3000** (Workspace) and **http://localhost:3000/settings** (Settings & Analytics).

---

## Project Structure

```text
NexusAI_RAG_ChatBot-main/
├── backend/
│   ├── agents/                # 5 AI Agents + AgentOrchestrator
│   ├── api/                   # upload, search, rag, metrics & analytics routers
│   ├── app/main.py            # FastAPI entry point & CORS
│   ├── config/settings.py     # Server-side GEMINI_API_KEY & RAG config
│   ├── middleware/            # X-User-ID workspace isolation
│   ├── models/                # Pydantic schemas
│   ├── services/              # extractor (PDF/DOCX/TXT/CSV), chunker, embedding, vector_store, analytics
│   └── tests/                 # 62 Pytest unit & API tests
├── frontend/
│   ├── app/                   # Two-page App Router (/ Workspace, /settings Settings)
│   ├── components/            # RAGChat, ReasoningDrawer, BottomNav, NeonCursor, UI primitives
│   ├── lib/                   # api.ts, pdf-generator.ts, constants.ts
│   └── types/                 # Shared TypeScript interfaces
├── docs/                      # 14 Agile & technical documentation files
├── sample_kb/                 # 3-domain synthetic knowledge base for demonstration
├── render.yaml                # Render backend deployment config
└── vercel.json                # Vercel frontend deployment config
```

---

## Live Deployment

- **Frontend (Vercel):** https://info-workspace.vercel.app
- **Backend (Render):** https://nexusai-1xq9.onrender.com

---

## Credits & Acknowledgements

**Program Credit:** **Infosys Springboard**

> This project was developed as part of the Infosys Springboard project initiative. I sincerely acknowledge Infosys Springboard for providing the learning opportunity, structured project requirements, and guidance that supported the development of this AI-powered intelligent query resolution system.

---

## Developer

**Sharath U R**  
GitHub: [sharathgowdaur-jpg](https://github.com/sharathgowdaur-jpg)

---

## License

This project is licensed under the MIT License — see [LICENSE](NexusAI_RAG_ChatBot-main/LICENSE).

---

<div align="center">
  <sub>Built with curiosity, innovation, and consistency.</sub>
</div>
