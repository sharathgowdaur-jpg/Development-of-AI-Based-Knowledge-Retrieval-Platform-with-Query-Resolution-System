"use client";

import React from "react";
import { cn } from "@/lib/utils";

export type InfoLogoProps = {
  size?: "xs" | "sm" | "md" | "lg";
  showText?: boolean;
  subtitle?: string;
  className?: string;
};

const sizeConfig = {
  xs: {
    container: "h-7 w-7 rounded-lg",
    svg: "h-4 w-4",
    title: "text-sm",
    subtitle: "text-[9px]",
    gap: "gap-2",
  },
  sm: {
    container: "h-8 w-8 rounded-xl",
    svg: "h-4.5 w-4.5",
    title: "text-base",
    subtitle: "text-[10px]",
    gap: "gap-2.5",
  },
  md: {
    container: "h-10 w-10 rounded-xl",
    svg: "h-5 w-5",
    title: "text-lg",
    subtitle: "text-[10px]",
    gap: "gap-3",
  },
  lg: {
    container: "h-12 w-12 rounded-2xl",
    svg: "h-6 w-6",
    title: "text-xl",
    subtitle: "text-xs",
    gap: "gap-3",
  },
};

export function InfoMonogram({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="10.5" cy="10.5" r="5" stroke="#00d4ff" strokeWidth="2.2" />
      <path
        d="M14.4 14.4L19.5 19.5"
        stroke="#a855f7"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="10.5" cy="10.5" r="1.8" fill="#00f5d4" />
    </svg>
  );
}

export function InfoLogo({
  size = "md",
  showText = false,
  subtitle,
  className,
}: InfoLogoProps) {
  const config = sizeConfig[size] || sizeConfig.md;

  return (
    <div
      className={cn("flex items-center select-none", config.gap, className)}
      {...(!showText
        ? { role: "img", "aria-label": "Info Query Master" }
        : { "aria-label": undefined })}
    >
      <div
        className={cn(
          "flex items-center justify-center shrink-0 transition-transform active:scale-95",
          "bg-[#0b090b] border border-[#00d4ff]/50 shadow-sm",
          config.container
        )}
        aria-hidden="true"
      >
        <InfoMonogram className={config.svg} />
      </div>

      {showText && (
        <div className="flex flex-col justify-center">
          <div
            className={cn(
              "font-bold tracking-tight text-text-primary leading-tight font-sans",
              config.title
            )}
          >
            Info Query Master
          </div>
          {subtitle && (
            <span
              className={cn(
                "uppercase tracking-wider text-text-tertiary font-mono font-medium leading-none mt-0.5",
                config.subtitle
              )}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export const NexusLogo = InfoLogo;
export const NexusMonogram = InfoMonogram;

export default InfoLogo;
