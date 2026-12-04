"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, Settings } from "lucide-react";

interface NavItem {
  name: string;
  href: string;
  neonKey: "workspace" | "settings";
  icon: React.ComponentType<{ className?: string }>;
  activeStyle: string;
  hoverStyle: string;
}

const navItems: NavItem[] = [
  {
    name: "Workspace",
    href: "/",
    neonKey: "workspace",
    icon: Sparkles,
    activeStyle:
      "bg-[#22D3EE] text-[#0b090b] shadow-[0_0_24px_rgba(34,211,238,0.55)] border border-[#22D3EE]",
    hoverStyle:
      "hover:text-[#22D3EE] hover:border-[#22D3EE]/60 hover:shadow-[0_0_18px_rgba(34,211,238,0.3)]",
  },
  {
    name: "Settings",
    href: "/settings",
    neonKey: "settings",
    icon: Settings,
    activeStyle:
      "bg-[#A78BFA] text-[#0b090b] shadow-[0_0_24px_rgba(167,139,250,0.55)] border border-[#A78BFA]",
    hoverStyle:
      "hover:text-[#A78BFA] hover:border-[#A78BFA]/60 hover:shadow-[0_0_18px_rgba(167,139,250,0.3)]",
  },
];

export function BottomNav() {
  const pathname = usePathname();

  const handleMagneticMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const dx = ((e.clientX - (rect.left + rect.width / 2)) / rect.width) * 8;
    const dy = ((e.clientY - (rect.top + rect.height / 2)) / rect.height) * 6;
    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(1.04)`;
  };

  const handleMagneticLeave = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.currentTarget.style.transform = "";
  };

  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-auto max-w-[calc(100vw-1.5rem)]"
    >
      <div className="flex items-center gap-2 sm:gap-3 rounded-full border border-[#22D3EE]/25 bg-[#0b090b]/95 p-2 shadow-[0_14px_40px_rgba(11,9,11,0.4)] backdrop-blur-xl">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              data-neon={item.neonKey}
              onMouseMove={handleMagneticMove}
              onMouseLeave={handleMagneticLeave}
              className={`neon-btn group relative flex h-[52px] items-center gap-3 rounded-full px-6 sm:px-8 text-base sm:text-[17px] font-bold tracking-tight active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] ${
                isActive
                  ? item.activeStyle
                  : `border border-transparent text-[#eef4f1]/80 hover:bg-white/10 ${item.hoverStyle}`
              }`}
            >
              <Icon
                className={`h-6 w-6 shrink-0 transition-transform duration-200 ${
                  isActive ? "scale-110" : "group-hover:rotate-6 group-hover:scale-110"
                }`}
              />
              <span className="whitespace-nowrap">{item.name}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export default BottomNav;
