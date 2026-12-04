# Project Overview — Info Query Master

**Official Project Title:** AI-Powered Intelligent Query Resolution System  
**Application Name:** Info Query Master  
**Developer:** Sharath U R  
**Program:** Infosys Springboard Project Initiative  

---

## 1. Project Statement

Modern organizations, students, and engineering teams accumulate vast amounts of unstructured and semi-structured information across PDFs, Word documents, plain text files, and FAQ spreadsheets. **Info Query Master** is an AI-powered knowledge retrieval and intelligent query resolution platform that ingests user documents, indexes them into dense semantic vectors, and resolves natural-language queries through a five-agent Retrieval-Augmented Generation (RAG) pipeline with verified citations, confidence scoring, voice interaction, and knowledge gap analytics.

---

## 2. Problem Definition

Traditional keyword-based search suffers from three critical limitations:
1. **Lexical Mismatch:** Keyword search fails when a user phrases a question differently from the exact terminology in the source document (e.g., asking about "carryover limit" when a policy says "unused leave roll-over").
2. **No Synthesis or Grounding:** Keyword search returns raw file matches rather than synthesized, multi-passage answers, forcing users to manually read dozens of pages.
3. **Lack of Transparency & Gap Visibility:** Standard LLM chatbots without RAG hallucinate facts and provide no source attribution, confidence indicators, or visibility into what questions remain unanswered.

---

## 3. Project Objectives

1. **Multi-Format Knowledge Ingestion:** Support PDF, DOCX, TXT, and FAQ CSV documents with page-aware extraction and overlapping text chunking.
2. **Semantic Vector Retrieval:** Generate dense embeddings via Google Gemini (`models/gemini-embedding-001`) and index them in FAISS (local CPU) or Pinecone (cloud serverless).
3. **Multi-Agent Orchestration:** Coordinate five specialized AI agents—Query Understanding, Retrieval, Response Generation, Clarification, and Conversation Memory—for accurate, context-aware query resolution.
4. **Voice & Conversational Accessibility:** Provide browser-native Speech-to-Text (STT) and Text-to-Speech (TTS) alongside multi-turn conversational memory.
5. **Response Transparency:** Surface source chunks, cosine similarity relevance scores, confidence tiers (`high` / `medium` / `low`), and agent reasoning steps.
6. **Query Analytics & Knowledge Gap Detection:** Track answered vs. unanswered queries, low-confidence responses, common query themes, and missing knowledge topics.

---

## 4. Expected Outcomes

- A production-ready, two-page web application (**Workspace** `/` and **Settings** `/settings`) deployed on Vercel with a FastAPI backend on Render.
- End-to-end validation across three distinct knowledge domains (Educational, Organizational Policies, and Technical Documentation).
- Comprehensive Agile documentation, product backlog, requirements traceability, test evidence, and security verification.

---

## 5. Official Milestones & Eight-Week Roadmap

| Milestone | Timeline | Sprints | Focus |
| :--- | :--- | :--- | :--- |
| **Milestone 1** | Week 1–2 | Sprint 1 – Sprint 2 | Requirements, architecture, document ingestion, chunking, embeddings, vector storage |
| **Milestone 2** | Week 3–4 | Sprint 3 – Sprint 4 | Query Understanding Agent, Retrieval Agent, Response Generation Agent, citations, orchestration |
| **Milestone 3** | Week 5–6 | Sprint 5 – Sprint 6 | Clarification Agent, Conversation Memory Agent, multi-turn chat, Voice STT/TTS, confidence scoring |
| **Milestone 4** | Week 7–8 | Sprint 7 – Sprint 8 | Query analytics, knowledge gap detection, 3-domain E2E testing, security, docs, Vercel deployment |
