'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, CheckCircle2, Search } from 'lucide-react';
import { AgentTraceStep } from '@/types';

interface ReasoningStep {
  title: string;
  detail: string;
  duration?: string;
  status: 'completed' | 'processing';
}

interface ReasoningDrawerProps {
  steps?: ReasoningStep[];
  agentTrace?: AgentTraceStep[];
}

export function ReasoningDrawer({
  steps = [
    {
      title: 'Searching Documents',
      detail: 'Searched uploaded files to find matching text sections.',
      duration: '120ms',
      status: 'completed',
    },
    {
      title: 'Selecting Best Matches',
      detail: 'Filtered and ranked the most relevant paragraphs for your question.',
      duration: '60ms',
      status: 'completed',
    },
    {
      title: 'Composing Answer',
      detail: 'Created a direct answer based on the verified excerpts.',
      duration: '15ms',
      status: 'completed',
    },
  ],
  agentTrace,
}: ReasoningDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);

  const effectiveSteps: ReasoningStep[] =
    agentTrace && agentTrace.length > 0
      ? agentTrace.map((t) => ({
          title: t.agent,
          detail: t.detail,
          duration: t.duration_ms !== undefined ? `${t.duration_ms}ms` : undefined,
          status: 'completed' as const,
        }))
      : steps;

  return (
    <div className="my-3 border border-border bg-surface-elevated rounded-xl overflow-hidden shadow-sm">
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-controls="reasoning-content"
        className="w-full flex items-center justify-between px-4 py-2.5 text-xs text-text-secondary hover:text-text-primary hover:bg-surface-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <div className="flex items-center gap-2">
          <Search className="w-3.5 h-3.5 text-text-primary" />
          <span className="font-semibold">How this answer was found</span>
          <span className="bg-surface text-text-tertiary px-2 py-0.5 rounded-full text-[10px] border border-border">
            {effectiveSteps.length} steps
          </span>
        </div>
        {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>

      {isOpen && (
        <div id="reasoning-content" role="region" className="px-4 py-3 border-t border-border space-y-3 text-xs bg-surface">
          {effectiveSteps.map((step, idx) => (
            <div key={idx} className="flex items-start gap-3 text-text-secondary">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
              <div className="flex-1 space-y-0.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-text-primary">{step.title}</span>
                  {step.duration && <span className="text-[10px] font-mono text-text-tertiary">{step.duration}</span>}
                </div>
                <p className="text-text-secondary text-[11px] leading-relaxed">{step.detail}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ReasoningDrawer;
