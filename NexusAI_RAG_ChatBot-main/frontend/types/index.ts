/**
 * Shared TypeScript types matching Info backend API response models.
 */

export interface DocumentPage {
  page_number?: number | null;
  text: string;
}

export interface IngestedDocumentSummary {
  document_id: string;
  filename: string;
  file_type: string;
  file_size: number;
  page_count: number;
  character_count: number;
  created_at?: string | null;
  is_indexed?: boolean;
  processing_status?: "uploaded" | "indexing" | "indexed" | "failed" | string;
  chunks_created?: number;
  embeddings_created?: number;
  indexed_at?: string | null;
}

export interface IngestedDocument extends IngestedDocumentSummary {
  mime_type: string;
  pages: DocumentPage[];
  metadata: Record<string, unknown>;
}

export interface UploadResponse {
  success: boolean;
  document: IngestedDocumentSummary;
  status: string;
}

export interface DocumentListResponse {
  documents: IngestedDocumentSummary[];
  total: number;
}

export interface DocumentDeleteResponse {
  success: boolean;
  document_id: string;
  message: string;
}

export interface IndexingResponse {
  document_id: string;
  chunks_created: number;
  embeddings_created: number;
  indexed: boolean;
}

export interface ConversationTurn {
  role: "user" | "assistant";
  content: string;
}

export interface AgentTraceStep {
  agent: string;
  detail: string;
  duration_ms?: number;
}

export interface AskRequest {
  question: string;
  top_k?: number;
  history?: ConversationTurn[];
}

export interface AskSource {
  chunk_id: string;
  document_id: string;
  filename: string;
  page_number?: number | null;
  score: number;
  metadata?: Record<string, unknown>;
  text_snippet?: string;
}

export interface AskResponse {
  question: string;
  answer: string;
  sources: AskSource[];
  retrieved_chunks: number;
  grounded: boolean;
  query_type?: string | null;
  confidence_score?: number | null;
  confidence_level?: "high" | "medium" | "low" | string | null;
  needs_clarification?: boolean;
  agent_trace?: AgentTraceStep[];
}

export interface AnalyticsSummary {
  total_queries: number;
  answered_queries: number;
  unanswered_queries: number;
  low_confidence_queries: number;
  clarification_requests: number;
  average_confidence: number;
  query_type_breakdown: Record<string, number>;
  common_query_themes: { theme: string; count: number }[];
  knowledge_gaps: {
    question: string;
    query_type: string;
    confidence_score: number;
    reason: string;
    timestamp?: string;
  }[];
}

export interface ApiError {
  detail: string;
}
