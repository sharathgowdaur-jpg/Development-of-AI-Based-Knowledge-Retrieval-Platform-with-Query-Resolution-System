# Multi-Agent Workflow — Info Query Master

This document describes the **actual implemented five-agent orchestration pipeline** in `backend/agents/`.

---

## 1. The Five AI Agents

| Agent | Module | Primary Responsibility | Inputs | Outputs |
| :--- | :--- | :--- | :--- | :--- |
| **1. Conversation Memory Agent** | `backend/agents/conversation_memory.py` | Maintains multi-turn context (`max_turns=6`), enriches follow-up queries with prior topic, formats history block. | `user_id`, `AskRequest.history`, session buffer | Normalized `history`, `retrieval_query`, `history_block` |
| **2. Query Understanding Agent** | `backend/agents/query_understanding.py` | Classifies queries into `greeting`, `factual`, `procedural`, `comparative`, or `ambiguous`; detects follow-up pronouns. | `question`, `has_history` | `QueryClassification` |
| **3. Clarification Agent** | `backend/agents/clarification.py` | Intercepts ambiguous or underspecified queries and asks targeted clarification questions listing indexed documents. | `question`, `QueryClassification`, `available_filenames` | Targeted clarification prompt (`needs_clarification=True`) |
| **4. Retrieval Agent** | `backend/agents/retrieval.py` | Embeds the contextualized query, executes `similarity_search`, ranks by cosine similarity, and filters via `ContextBuilder` (`score >= 0.30`). | `retrieval_query`, `top_k`, `user_id` | `RetrievalResult` (`filtered_results`, `top_score`, `avg_score`) |
| **5. Response Generation Agent** | `backend/agents/response_generation.py` | Synthesizes grounded Markdown answers (sync or SSE stream) using Gemini, attaches `AskSource` citations, and computes confidence scores. | `question`, `filtered_results`, `history_block`, `query_type` | Grounded answer, `sources`, `confidence_score`, `confidence_level` |

---

## 2. Multi-Agent Orchestration Flow

```mermaid
flowchart TD
    Q["User Question + Client History"] --> MEM["1. Conversation Memory Agent<br/>Load recent turns"]
    MEM --> QU["2. Query Understanding Agent<br/>Classify intent & ambiguity"]
    QU -->|Greeting| GR["Return Nexus_Bot Greeting"]
    QU -->|Ambiguous| CL["3. Clarification Agent<br/>Request targeted clarification"]
    QU -->|Factual / Procedural / Comparative| ENRICH["Memory Agent: Resolve follow-up context"]
    ENRICH --> RET["4. Retrieval Agent<br/>Embed -> Vector Search -> Rank -> Filter (>=0.30)"]
    RET -->|0 chunks| GAP["Fallback + Record Knowledge Gap"]
    RET -->|>=1 chunks| GEN["5. Response Generation Agent<br/>Grounded Gemini Synthesis + Confidence Score"]
    GEN -->|Insufficient Context Detected| GAP
    GEN -->|Grounded Answer| OUT["Return Answer + Citations + Confidence + Agent Trace"]
    OUT --> LOG["Record Turn in Memory + QueryAnalyticsService"]
```

---

## 3. Query Resolution Sequence

```mermaid
sequenceDiagram
    autonumber
    actor U as User (Browser)
    participant FE as Next.js Workspace
    participant API as FastAPI /api/v1/ask/stream
    participant ORCH as AgentOrchestrator
    participant MEM as ConversationMemoryAgent
    participant QU as QueryUnderstandingAgent
    participant RET as RetrievalAgent
    participant GEN as ResponseGenerationAgent
    participant AN as QueryAnalyticsService

    U->>FE: Submit question (text or voice STT)
    FE->>API: POST /api/v1/ask/stream (question, top_k, history, X-User-ID)
    API->>ORCH: run_stream(request)
    ORCH->>MEM: get_history(user_id, client_history)
    ORCH->>QU: classify(question, has_history)
    alt Ambiguous Query
        ORCH-->>API: Clarification prompt + agent_trace
    else Clear Query
        ORCH->>MEM: build_retrieval_query()
        ORCH->>RET: retrieve(retrieval_query, top_k, user_id)
        RET-->>ORCH: filtered_results + top_score
        ORCH->>GEN: compute_confidence() + generate_stream()
        API-->>FE: SSE metadata (sources, confidence, query_type, agent_trace)
        loop Token Stream
            GEN-->>API: token
            API-->>FE: SSE token
        end
        ORCH->>MEM: record_turn(user_id, question, answer)
        ORCH->>AN: record_query(...)
    end
    FE-->>U: Render Markdown answer, confidence badge, citations & TTS option
```
