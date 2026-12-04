# User Guide — Info Query Master

## 1. Navigating the Two-Page Interface
Info Query Master uses a clean two-page layout accessible from the floating bottom navigation bar:
- **Workspace (`/`):** Upload documents, manage your knowledge base, ask questions via text or voice, inspect source citations, listen to answers via Text-to-Speech, and export conversations to PDF.
- **Settings (`/settings`):** Check live AI Service Status, manage your private Workspace Session ID, adjust Retrieval Sources (`1–10`), view **Query Analytics & Knowledge Gaps**, and clear local chat history.

## 2. Uploading & Indexing Documents
1. Click the neon blue **`+`** button in the chat bar (or drag and drop a file onto the workspace).
2. Supported formats: **PDF** (`.pdf`), **Word** (`.docx`), **Plain Text** (`.txt`), and **FAQ CSV** (`.csv`) up to **10 MB**.
3. Wait for automatic extraction and vector indexing (`Ready for RAG Q&A`). You can also manage or delete files from the expandable **Documents** panel.

## 3. Asking Questions (Text & Voice)
- **Text:** Type your question (e.g., *"Compare FAISS vs Pinecone"* or *"How many days of annual leave do employees accrue?"*) and press **Enter** or click **Ask**.
- **Voice Input (STT):** Click the **Microphone** icon in the chat bar (supported in Chrome/Edge) and speak your question.
- **Text-to-Speech (TTS):** Click **Listen** above any assistant response to hear it read aloud; click **Stop** to pause.
- **Multi-Turn Follow-Ups:** Ask natural follow-up questions (e.g., *"What about the carryover limit for it?"*)—the Conversation Memory Agent automatically carries context from recent turns.

## 4. Verifying Transparency & Citations
- Each answer displays a **Query Type** pill (`FACTUAL`, `PROCEDURAL`, `COMPARATIVE`) and a **Confidence Badge** (`HIGH`, `MEDIUM`, or `LOW` with percentage).
- Expand **How this answer was found** (`ReasoningDrawer`) to inspect the multi-agent execution trace.
- Click **Sources (N)** and select any source card to view the exact vector chunk text, page number, and similarity match percentage.
