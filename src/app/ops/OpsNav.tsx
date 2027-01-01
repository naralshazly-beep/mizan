"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/ops", label: "النهارده" },
  { href: "/ops/trends", label: "الترندات" },
  { href: "/ops/content", label: "المحتوى" },
  { href: "/ops/store", label: "المتجر" },
] as const;

export function OpsNav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 border-b border-border">
      {TABS.map((tab) => {
        const active = tab.href === "/ops" ? pathname === "/ops" : pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`-mb-px border-b-2 px-3 pb-2 text-body font-semibold transition-colors duration-150 ${active ? "border-accent text-text" : "border-transparent text-text-muted hover:text-text"}`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
