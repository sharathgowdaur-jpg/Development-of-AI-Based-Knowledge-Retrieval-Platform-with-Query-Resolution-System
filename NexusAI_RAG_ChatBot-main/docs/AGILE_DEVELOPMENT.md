# Agile Development Methodology — Info Query Master

**Project Title:** AI-Powered Intelligent Query Resolution System  
**Application Name:** Info Query Master  
**Developer:** Sharath U R  

> **Transparency Note:** The eight-week, eight-sprint structure below represents the **proposed Agile sprint plan** aligned with the four official Infosys Springboard milestones. Actual implementation and verification statuses reflect observed evidence in the codebase as of the final evaluation. Historical sprint ceremony dates (standups, sprint reviews, retrospectives) are not fabricated.

---

## 1. Core Agile Concepts

- **Agile Methodology:** An iterative, incremental software engineering approach that delivers working software in short time-boxed cycles, prioritizes user value, and adapts to feedback.
- **Sprint:** A fixed-length iteration (1 week in this proposed 8-week roadmap) with a clear sprint goal and potentially shippable increment.
- **Product Backlog:** A prioritized, evolving list of all features, technical enhancements, and defects required for the product, ordered using MoSCoW prioritization.
- **User Story:** A concise, user-centric requirement formatted as *"As a [role], I want [capability], so that [benefit]."*
- **Acceptance Criteria:** Explicit, testable conditions that a user story must satisfy to be considered complete.
- **Sprint Review:** An inspection event at the end of a sprint where the working increment is demonstrated against acceptance criteria.
- **Sprint Retrospective:** A reflection event focused on process, tooling, and quality improvements for the next sprint.
- **Definition of Done (DoD):** The shared quality gate: code implemented, lint/type checks passing, unit/integration tests passing, security rules verified, and documentation updated.

---

## 2. Why Sprint-Based Development Was Selected

An AI-powered RAG system spans multiple interdependent layers (document parsing, vector indexing, multi-agent orchestration, streaming UI, voice I/O, and analytics). Breaking the 8-week timeline into **four 2-week milestones** and **eight 1-week sprints** ensures:
1. Early validation of the core RAG pipeline across multiple domains before building advanced agents.
2. Incremental risk reduction (API security, vector dimension compatibility, and grounding).
3. Continuous verification via automated `pytest`, `flake8`, `eslint`, and `next build` checks.

---

## 3. Four Official Milestones & Eight-Week Proposed Roadmap

```mermaid
flowchart LR
    M1["Milestone 1 (Wk 1–2)<br/>S1: Architecture & Plan<br/>S2: Ingestion & Vector RAG"] --> M2["Milestone 2 (Wk 3–4)<br/>S3: Query & Retrieval Agents<br/>S4: Response & Orchestration"]
    M2 --> M3["Milestone 3 (Wk 5–6)<br/>S5: Clarification & Memory<br/>S6: Voice & Transparency"]
    M3 --> M4["Milestone 4 (Wk 7–8)<br/>S7: Analytics & Gaps<br/>S8: 3-Domain QA & Deploy"]
```

| Milestone | Weeks | Proposed Sprints | Primary Deliverables | Verification Status |
| :--- | :--- | :--- | :--- | :--- |
| **Milestone 1** | Week 1–2 | Sprint 1, Sprint 2 | Architecture, PDF/DOCX/TXT/CSV ingestion, chunking, Gemini embeddings, FAISS/Pinecone | **Verified** |
| **Milestone 2** | Week 3–4 | Sprint 3, Sprint 4 | Query Understanding Agent, Retrieval Agent, Response Generation Agent, citations, orchestration | **Verified** |
| **Milestone 3** | Week 5–6 | Sprint 5, Sprint 6 | Clarification Agent, Conversation Memory Agent, multi-turn chat, Web Speech STT/TTS, confidence | **Verified** |
| **Milestone 4** | Week 7–8 | Sprint 7, Sprint 8 | Query analytics, knowledge gap detection, 3-domain E2E tests, security, docs, Vercel deploy | **Verified** |

Detailed per-sprint breakdowns are maintained in [SPRINT_PLANNING.md](file:///d:/INFOSYS/NexusAI_RAG_ChatBot-main/docs/SPRINT_PLANNING.md).
