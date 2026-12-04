"use client";

import React from "react";
import { AppShell } from "@/components/layout/app-shell";
import { RAGChat } from "@/components/chat/rag-chat";

export default function WorkspacePage() {
  return (
    <AppShell title="Workspace" fullBleed={true}>
      <RAGChat />
    </AppShell>
  );
}
