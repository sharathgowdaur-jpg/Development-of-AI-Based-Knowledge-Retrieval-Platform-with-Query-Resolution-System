"use client";

import React, { useEffect, useRef, useState } from "react";

const NEON_COLORS: Record<string, string> = {
  workspace: "#22D3EE",
  settings: "#A78BFA",
  upload: "#38BDF8",
  ask: "#34D399",
  download: "#FBBF24",
  destructive: "#FB7185",
  suggested: "#EC4899",
  default: "#22D3EE",
};

export function NeonCursor() {
  const [enabled, setEnabled] = useState(false);
  const glowRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const rippleContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateEnabled = () => {
      setEnabled(finePointer.matches && !reducedMotion.matches);
    };

    updateEnabled();
    finePointer.addEventListener("change", updateEnabled);
    reducedMotion.addEventListener("change", updateEnabled);

    return () => {
      finePointer.removeEventListener("change", updateEnabled);
      reducedMotion.removeEventListener("change", updateEnabled);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let visible = false;
    let isInteractive = false;
    let isTextTarget = false;
    let activeColor = NEON_COLORS.default;
    let rafId = 0;

    const applyVisuals = () => {
      currentX += (targetX - currentX) * 0.28;
      currentY += (targetY - currentY) * 0.28;

      if (glowRef.current) {
        const glowScale = isInteractive ? 1.35 : 1;
        glowRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%) scale(${glowScale})`;
        glowRef.current.style.opacity = visible ? (isTextTarget ? "0.2" : "0.55") : "0";
        glowRef.current.style.background = `radial-gradient(circle, ${activeColor}55 0%, ${activeColor}18 45%, transparent 72%)`;
      }

      if (ringRef.current) {
        const ringScale = isInteractive ? 1.3 : 1;
        ringRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%) scale(${ringScale})`;
        ringRef.current.style.opacity = visible && !isTextTarget ? "0.9" : "0";
        ringRef.current.style.borderColor = activeColor;
        ringRef.current.style.boxShadow = `0 0 12px ${activeColor}80`;
      }

      rafId = requestAnimationFrame(applyVisuals);
    };

    const handleMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        currentX = targetX;
        currentY = targetY;
        visible = true;
      }

      const target = e.target as HTMLElement | null;
      if (!target) return;

      const neonEl = target.closest("[data-neon]") as HTMLElement | null;
      const neonKey = neonEl?.getAttribute("data-neon") || "default";
      activeColor = NEON_COLORS[neonKey] || NEON_COLORS.default;

      isTextTarget = Boolean(
        target.closest("input, textarea, [contenteditable='true']")
      );
      isInteractive = Boolean(
        target.closest("a, button, select, [role='button'], [data-neon]")
      );
    };

    const handleMouseLeave = () => {
      visible = false;
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (!rippleContainerRef.current) return;
      const ripple = document.createElement("span");
      ripple.className = "neon-click-ripple";
      ripple.style.left = `${e.clientX}px`;
      ripple.style.top = `${e.clientY}px`;
      ripple.style.borderColor = activeColor;
      ripple.style.boxShadow = `0 0 14px ${activeColor}88`;
      rippleContainerRef.current.appendChild(ripple);
      setTimeout(() => {
        ripple.remove();
      }, 300);
    };

    rafId = requestAnimationFrame(applyVisuals);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("mousedown", handleMouseDown, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", handleMouseMove);
      document.documentElement.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("mousedown", handleMouseDown);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
    >
      {/* Soft circular glow */}
      <div
        ref={glowRef}
        className="pointer-events-none fixed top-0 left-0 h-28 w-28 rounded-full will-change-transform transition-[opacity] duration-200"
        style={{ opacity: 0 }}
      />
      {/* Crisp neon ring */}
      <div
        ref={ringRef}
        className="pointer-events-none fixed top-0 left-0 h-6 w-6 rounded-full border-2 will-change-transform transition-[opacity,border-color] duration-150"
        style={{ opacity: 0 }}
      />
      {/* Click ripples */}
      <div ref={rippleContainerRef} className="pointer-events-none fixed inset-0" />
    </div>
  );
}

export default NeonCursor;
