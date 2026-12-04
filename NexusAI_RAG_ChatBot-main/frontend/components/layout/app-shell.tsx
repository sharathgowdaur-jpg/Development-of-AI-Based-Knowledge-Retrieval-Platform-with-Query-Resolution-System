"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BottomNav } from "./bottom-nav";
import { InfoLogo } from "@/components/ui/nexus-logo";
import { apiClient } from "@/lib/api";

interface AppShellProps {
  children: React.ReactNode;
  title: string;
  action?: React.ReactNode;
  fullBleed?: boolean;
}

export function AppShell({
  children,
  title,
  action,
  fullBleed = false,
}: AppShellProps) {
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const isDev = process.env.NODE_ENV !== "production";

  useEffect(() => {
    let active = true;

    const checkStatus = async () => {
      try {
        await apiClient.getMetrics();
        if (active) setIsOnline(true);
      } catch {
        if (active) setIsOnline(false);
      }
    };

    checkStatus();
    const interval = setInterval(checkStatus, 30000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="flex min-h-screen w-full flex-col bg-background text-text-primary font-sans">
      {!fullBleed && (
        <header className="sticky top-0 z-30 border-b border-border bg-surface/95 px-5 py-4 sm:px-8 backdrop-blur-md shadow-sm">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <Link
                href="/"
                className="flex items-center gap-3 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl"
              >
                <InfoLogo size="lg" showText />
              </Link>
              <span className="hidden sm:inline-block h-7 w-px bg-border" aria-hidden="true" />
              <h1 className="text-2xl sm:text-[36px] leading-tight font-extrabold tracking-tight text-text-primary truncate">
                {title}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {isDev && (
                <span className="hidden lg:inline-flex items-center rounded-full border border-[#FBBF24]/50 bg-[#FBBF24]/15 px-3 py-1 text-xs font-mono font-bold uppercase tracking-wider text-[#92400e]">
                  DEV
                </span>
              )}
              <div
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-semibold ${
                  isOnline
                    ? "border-[#34D399]/50 bg-[#34D399]/15 text-[#033c20]"
                    : "border-[#FB7185]/50 bg-[#FB7185]/15 text-[#9f1239]"
                }`}
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    isOnline
                      ? "bg-[#34D399] shadow-[0_0_8px_#34D399]"
                      : "bg-[#FB7185] shadow-[0_0_8px_#FB7185]"
                  }`}
                />
                <span>{isOnline ? "Online" : "Offline"}</span>
              </div>
              {action && <div className="flex flex-wrap items-center gap-3">{action}</div>}
            </div>
          </div>
        </header>
      )}

      <main
        className={`flex-1 w-full bg-background ${
          fullBleed ? "p-0 h-full" : "px-5 py-6 sm:px-8 sm:py-8 pb-32"
        }`}
      >
        {fullBleed ? (
          <div className="h-full w-full">{children}</div>
        ) : (
          <div className="mx-auto w-full max-w-6xl min-w-0">{children}</div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}

export default AppShell;
