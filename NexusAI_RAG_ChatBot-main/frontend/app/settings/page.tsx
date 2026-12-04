"use client";

import React, { useState, useEffect } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { apiClient, SystemMetrics } from "@/lib/api";
import { AnalyticsSummary } from "@/types";
import {
  User,
  Database,
  RefreshCw,
  Copy,
  Check,
  Edit3,
  Save,
  X,
  Trash2,
  ShieldCheck,
  AlertCircle,
  Loader2,
  FileText,
  Sparkles,
  BarChart3,
  AlertTriangle,
} from "lucide-react";

export default function SettingsPage() {
  const [aiServiceStatus, setAiServiceStatus] = useState<
    "checking" | "connected" | "disconnected" | "unavailable"
  >("checking");

  // User / Workspace State
  const [userId, setUserId] = useState<string>("");
  const [isEditingUserId, setIsEditingUserId] = useState<boolean>(false);
  const [customInput, setCustomInput] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);
  const [idError, setIdError] = useState<string | null>(null);

  // System Metrics State
  const [metrics, setMetrics] = useState<SystemMetrics | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [loadingMetrics, setLoadingMetrics] = useState<boolean>(false);
  const [metricsError, setMetricsError] = useState<string | null>(null);

  // History State
  const [cacheCleared, setCacheCleared] = useState<boolean>(false);

  // Retrieval Settings State (Top-K Sources)
  const [topK, setTopK] = useState<number>(5);
  const [topKSaved, setTopKSaved] = useState<boolean>(false);

  useEffect(() => {
    // 1. Purge any legacy client-side API keys from browser storage
    try {
      localStorage.removeItem("info_gemini_api_key");
      sessionStorage.removeItem("info_gemini_api_key");
    } catch {
      // Ignore storage errors
    }

    // 2. Load User ID
    try {
      const stored =
        localStorage.getItem("info_user_id") ||
        localStorage.getItem("nexusai_user_id");
      if (stored) {
        setUserId(stored);
        setCustomInput(stored);
      }
    } catch {
      // Ignore localStorage errors
    }

    // 3. Load Retrieval Top-K
    try {
      const savedTopK = localStorage.getItem("info_rag_top_k");
      if (savedTopK) {
        const parsed = Number(savedTopK);
        if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 10) {
          setTopK(parsed);
        }
      }
    } catch {
      // Ignore localStorage errors
    }

    // 4. Fetch Metrics
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    setLoadingMetrics(true);
    setMetricsError(null);
    setAiServiceStatus("checking");
    try {
      const [data, analyticsData] = await Promise.all([
        apiClient.getMetrics(),
        apiClient.getAnalytics(),
      ]);
      setMetrics(data);
      setAnalytics(analyticsData);
      setAiServiceStatus("connected");
    } catch (err: unknown) {
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        setAiServiceStatus("disconnected");
      } else {
        setAiServiceStatus("unavailable");
      }
      setMetricsError(
        err instanceof Error ? err.message : "Failed to load system metrics."
      );
    } finally {
      setLoadingMetrics(false);
    }
  };

  const handleCopyUserId = () => {
    if (!userId) return;
    navigator.clipboard.writeText(userId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveCustomUserId = () => {
    const clean = customInput.trim();
    if (!clean) {
      setIdError("Workspace name cannot be empty.");
      return;
    }
    const sanitized = clean.replace(/[^a-zA-Z0-9_-]/g, "_");
    if (!sanitized) {
      setIdError("Workspace name must contain letters or numbers.");
      return;
    }

    localStorage.setItem("info_user_id", sanitized);
    localStorage.setItem("nexusai_user_id", sanitized);
    setUserId(sanitized);
    setIsEditingUserId(false);
    setIdError(null);
    window.location.reload();
  };

  const handleResetUserId = () => {
    if (
      window.confirm(
        "Create a new private workspace? Your view will switch to a fresh workspace session."
      )
    ) {
      const newId = `usr_${Math.random().toString(36).substring(2, 11)}_${Date.now().toString(36)}`;
      localStorage.setItem("info_user_id", newId);
      localStorage.setItem("nexusai_user_id", newId);
      setUserId(newId);
      setCustomInput(newId);
      window.location.reload();
    }
  };

  const handleClearChatHistory = () => {
    if (window.confirm("Clear all locally saved chat history?")) {
      try {
        sessionStorage.removeItem("info_chat_messages");
        sessionStorage.removeItem("nexusai_rag_chat_messages");
        setCacheCleared(true);
        setTimeout(() => setCacheCleared(false), 2500);
      } catch {
        // Ignore
      }
    }
  };

  return (
    <AppShell
      title="Settings"
    >
      <div className="w-full min-w-0 max-w-5xl space-y-8 pb-12">
        {/* 1. AI SERVICE STATUS */}
        <section data-neon="settings" className="neon-card rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm hover:border-[#A78BFA]/60 hover:shadow-[0_0_22px_rgba(167,139,250,0.16)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-muted text-[#A78BFA] border border-border shadow-sm shrink-0">
                <Sparkles className="h-6 w-6" />
              </div>
              <h2 className="font-bold text-text-primary text-lg sm:text-2xl">
                AI Service Status
              </h2>
            </div>

            <div className="flex items-center gap-3 self-start sm:self-auto">
              <span
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm sm:text-base font-bold border ${
                  aiServiceStatus === "connected"
                    ? "border-[#34D399]/60 bg-[#34D399]/15 text-[#033c20]"
                    : aiServiceStatus === "disconnected"
                    ? "border-[#FB7185]/60 bg-[#FB7185]/15 text-[#9f1239]"
                    : aiServiceStatus === "unavailable"
                    ? "border-[#FBBF24]/60 bg-[#FBBF24]/15 text-[#92400e]"
                    : "border-border bg-surface-muted text-text-secondary"
                }`}
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    aiServiceStatus === "connected"
                      ? "bg-[#34D399] shadow-[0_0_8px_#34D399]"
                      : aiServiceStatus === "disconnected"
                      ? "bg-[#FB7185] shadow-[0_0_8px_#FB7185]"
                      : aiServiceStatus === "unavailable"
                      ? "bg-[#FBBF24] shadow-[0_0_8px_#FBBF24]"
                      : "bg-text-muted animate-pulse"
                  }`}
                />
                <span>
                  {aiServiceStatus === "connected"
                    ? "AI Service: Connected"
                    : aiServiceStatus === "disconnected"
                    ? "AI Service: Disconnected"
                    : aiServiceStatus === "unavailable"
                    ? "AI Service: Unavailable"
                    : "AI Service: Checking..."}
                </span>
              </span>
            </div>
          </div>
        </section>

        {/* 2. WORKSPACE SESSION */}
        <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface-muted text-text-primary border border-border shadow-sm shrink-0">
                <User className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-bold text-text-primary text-base sm:text-lg">
                  Private Workspace
                </h2>
                <p className="text-xs text-text-secondary mt-0.5">
                  Isolates your uploaded documents and conversations so they stay completely private.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-3 py-1 text-xs font-semibold text-text-primary border border-border self-start sm:self-auto">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Ready
            </span>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-text-secondary">
                Workspace ID
              </label>
              {!isEditingUserId && (
                <button
                  onClick={() => {
                    setIsEditingUserId(true);
                    setCustomInput(userId);
                    setIdError(null);
                  }}
                  className="flex items-center gap-1.5 text-xs font-medium text-text-primary hover:underline transition-colors"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Rename Workspace</span>
                </button>
              )}
            </div>

            {isEditingUserId ? (
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <input
                    type="text"
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    placeholder="Enter custom workspace name..."
                    className="flex-1 rounded-xl border border-border bg-surface-elevated px-4 py-3 font-mono text-xs text-text-primary font-semibold focus:outline-none focus:ring-2 focus:ring-accent transition-all duration-200"
                    autoFocus
                  />
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleSaveCustomUserId}
                      className="flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-xs font-semibold text-accent-foreground hover:bg-accent-hover transition-all shadow-sm active:scale-[0.98]"
                    >
                      <Save className="h-4 w-4" />
                      <span>Save & Switch</span>
                    </button>
                    <button
                      onClick={() => {
                        setIsEditingUserId(false);
                        setIdError(null);
                      }}
                      className="flex items-center justify-center rounded-xl border border-border bg-surface-muted p-3 text-text-tertiary hover:text-text-primary transition-colors active:scale-95"
                      title="Cancel"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                {idError && (
                  <p className="text-xs text-destructive">{idError}</p>
                )}
                <p className="text-xs text-text-tertiary">
                  Give your workspace an easy name like <code className="text-text-primary font-mono bg-surface-muted px-1.5 py-0.5 rounded">my-research</code>.
                </p>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="flex-1 rounded-xl border border-border bg-surface-elevated px-4 py-3 font-mono text-xs text-text-primary font-semibold select-all truncate">
                  {userId || "Loading workspace session..."}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopyUserId}
                    className="flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl border border-border bg-surface-elevated px-4 py-3 text-xs font-semibold text-text-secondary hover:bg-surface-muted hover:text-text-primary transition-all shadow-sm active:scale-[0.98]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-500" />
                        <span className="text-emerald-500">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 text-text-primary" />
                        <span>Copy ID</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleResetUserId}
                    className="flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl border border-border bg-surface-elevated px-4 py-3 text-xs font-semibold text-text-secondary hover:bg-surface-muted hover:text-text-primary transition-all shadow-sm active:scale-[0.98]"
                    title="Switch to a clean, fresh workspace"
                  >
                    <RefreshCw className="h-4 w-4" />
                    <span>New Workspace</span>
                  </button>
                </div>
              </div>
            )}

            <p className="text-xs text-text-tertiary leading-relaxed">
              Documents and queries in this workspace belong only to you and never mix with other sessions.
            </p>
          </div>
        </section>

        {/* 3. KNOWLEDGE BASE STATUS */}
        <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface-muted text-text-primary border border-border shadow-sm shrink-0">
                <Database className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-bold text-text-primary text-base sm:text-lg">
                  Knowledge Base Status
                </h2>
                <p className="text-xs text-text-secondary mt-0.5">
                  Overview of all indexed documents and search index status.
                </p>
              </div>
            </div>
            <button
              onClick={fetchMetrics}
              disabled={loadingMetrics}
              className="flex items-center gap-2 rounded-xl border border-border bg-surface-elevated px-3.5 py-2 text-xs font-medium text-text-secondary hover:text-text-primary hover:bg-surface-muted disabled:opacity-50 transition-all active:scale-95 self-start sm:self-auto"
              title="Refresh Status"
            >
              <RefreshCw
                className={`h-4 w-4 ${loadingMetrics ? "animate-spin text-text-primary" : ""}`}
              />
              <span>Refresh</span>
            </button>
          </div>

          {loadingMetrics ? (
            <div className="flex items-center justify-center p-8 text-xs text-text-tertiary gap-3">
              <Loader2 className="h-5 w-5 animate-spin text-text-primary" />
              <span>Checking document engine...</span>
            </div>
          ) : metricsError ? (
            <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-elevated p-4 text-xs text-text-secondary">
              <AlertCircle className="h-5 w-5 text-text-primary shrink-0" />
              <span>{metricsError}</span>
            </div>
          ) : metrics ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="rounded-xl border border-border bg-surface-elevated p-4 space-y-1.5">
                  <span className="text-xs font-medium text-text-secondary">
                    Total Documents
                  </span>
                  <div className="text-xl font-bold text-text-primary">
                    {metrics.total_documents}
                  </div>
                  <p className="text-[11px] text-text-tertiary">All uploaded files</p>
                </div>

                <div className="rounded-xl border border-border bg-surface-elevated p-4 space-y-1.5">
                  <span className="text-xs font-medium text-text-secondary">
                    Ready for Search
                  </span>
                  <div className="text-xl font-bold text-emerald-500">
                    {metrics.total_indexed_documents}
                  </div>
                  <p className="text-[11px] text-text-tertiary">Indexed and searchable</p>
                </div>

                <div className="rounded-xl border border-border bg-surface-elevated p-4 space-y-1.5">
                  <span className="text-xs font-medium text-text-secondary">
                    Searchable Passages
                  </span>
                  <div className="text-xl font-bold text-text-primary">
                    {metrics.total_chunks_created}
                  </div>
                  <p className="text-[11px] text-text-tertiary">Document sections</p>
                </div>

                <div className="rounded-xl border border-border bg-surface-elevated p-4 space-y-1.5">
                  <span className="text-xs font-medium text-text-secondary">
                    Search Engine
                  </span>
                  <div className="text-base font-bold text-text-primary flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span>Online & Ready</span>
                  </div>
                  <p className="text-[11px] text-text-tertiary">High-speed retrieval</p>
                </div>
              </div>
            </div>
          ) : null}
        </section>

        {/* 3.5 RETRIEVAL CONFIGURATION */}
        <section data-neon="settings" className="neon-card rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm space-y-4 hover:border-[#A78BFA]/60 hover:shadow-[0_0_22px_rgba(167,139,250,0.16)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-bold text-text-primary text-lg sm:text-2xl">
                Retrieval Sources
              </h2>
              <p className="text-sm sm:text-base text-text-secondary mt-1">
                Number of document passages retrieved per question.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <select
                value={topK}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setTopK(val);
                  try {
                    localStorage.setItem("info_rag_top_k", String(val));
                    setTopKSaved(true);
                    setTimeout(() => setTopKSaved(false), 2000);
                  } catch {
                    // Ignore storage errors
                  }
                }}
                className="h-12 rounded-2xl border-2 border-border bg-surface-elevated px-4 text-base font-bold text-text-primary focus:border-[#A78BFA] focus:outline-none cursor-pointer"
              >
                {[1, 2, 3, 4, 5, 7, 10].map((k) => (
                  <option key={k} value={k}>
                    {k} {k === 1 ? "source" : "sources"}
                  </option>
                ))}
              </select>
              {topKSaved && (
                <span className="text-sm font-bold text-[#033c20]">Saved</span>
              )}
            </div>
          </div>
        </section>

        {/* 3.8 QUERY ANALYTICS & KNOWLEDGE GAP DETECTION */}
        <section data-neon="analytics" className="neon-card rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm space-y-5 hover:border-[#22D3EE]/50 hover:shadow-[0_0_22px_rgba(34,211,238,0.14)]">
          <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface-muted text-[#22D3EE] border border-border shadow-sm shrink-0">
                <BarChart3 className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-bold text-text-primary text-lg sm:text-xl">
                  Query Analytics & Knowledge Gaps
                </h2>
                <p className="text-xs sm:text-sm text-text-secondary mt-0.5">
                  Tracks answered queries, low-confidence responses, common themes, and missing knowledge.
                </p>
              </div>
            </div>
          </div>

          {analytics ? (
            <div className="space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl border border-border bg-surface-elevated p-4 space-y-1">
                  <span className="text-xs font-medium text-text-secondary">Total Queries</span>
                  <div className="text-xl font-bold text-text-primary">{analytics.total_queries}</div>
                </div>
                <div className="rounded-xl border border-border bg-surface-elevated p-4 space-y-1">
                  <span className="text-xs font-medium text-text-secondary">Answered</span>
                  <div className="text-xl font-bold text-emerald-500">{analytics.answered_queries}</div>
                </div>
                <div className="rounded-xl border border-border bg-surface-elevated p-4 space-y-1">
                  <span className="text-xs font-medium text-text-secondary">Unanswered</span>
                  <div className="text-xl font-bold text-amber-500">{analytics.unanswered_queries}</div>
                </div>
                <div className="rounded-xl border border-border bg-surface-elevated p-4 space-y-1">
                  <span className="text-xs font-medium text-text-secondary">Avg Confidence</span>
                  <div className="text-xl font-bold text-[#22D3EE]">
                    {Math.round((analytics.average_confidence || 0) * 100)}%
                  </div>
                </div>
              </div>

              {analytics.common_query_themes.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-text-tertiary">
                    Common Query Themes
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {analytics.common_query_themes.map((t) => (
                      <span
                        key={t.theme}
                        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-elevated px-3 py-1 text-xs font-medium text-text-primary"
                      >
                        <span>{t.theme}</span>
                        <span className="rounded-full bg-surface-muted px-1.5 py-0.5 text-[10px] font-mono text-text-secondary">
                          {t.count}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-text-tertiary">
                  Detected Knowledge Gaps ({analytics.knowledge_gaps.length})
                </h3>
                {analytics.knowledge_gaps.length === 0 ? (
                  <p className="text-xs text-text-tertiary">
                    No unanswered or low-confidence knowledge gaps detected yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {analytics.knowledge_gaps.slice(0, 5).map((gap, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-2.5 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-xs"
                      >
                        <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-text-primary truncate">{gap.question}</p>
                          <p className="text-[11px] text-text-tertiary mt-0.5">
                            {gap.reason} • Type: {gap.query_type}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <p className="text-xs text-text-tertiary">
              Analytics telemetry will appear once the backend analytics endpoint is active and queries are processed.
            </p>
          )}
        </section>

        {/* 4. PRIVACY & CACHE MAINTENANCE */}
        <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3.5 border-b border-border pb-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface-muted text-text-primary border border-border shadow-sm shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-bold text-text-primary text-base sm:text-lg">
                Privacy & Data Controls
              </h2>
              <p className="text-xs text-text-secondary mt-0.5">
                Manage locally cached questions, answers, and browser data.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xs font-semibold text-text-primary">
                Clear Saved Chat History
              </h3>
              <p className="text-xs text-text-tertiary mt-1">
                Removes locally saved conversation questions and answers from your browser.
              </p>
            </div>

            <button
              onClick={handleClearChatHistory}
              className="flex items-center gap-2 rounded-xl border border-border bg-surface-elevated px-4 py-2.5 text-xs font-semibold text-text-primary hover:bg-surface-muted transition-all active:scale-[0.98] shrink-0"
            >
              <Trash2 className="h-4 w-4" />
              <span>{cacheCleared ? "Chat History Cleared!" : "Clear Chat History"}</span>
            </button>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
