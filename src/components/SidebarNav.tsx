"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Calculator,
  FlaskConical,
  GraduationCap,
  Home,
  Landmark,
  Languages,
} from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  isActive: (pathname: string) => boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Utama",
    shortLabel: "Utama",
    icon: Home,
    isActive: (pathname) => pathname === "/",
  },
  {
    href: "/practice/matematik",
    label: "Matematik (1449)",
    shortLabel: "Matematik",
    icon: Calculator,
    isActive: (pathname) => pathname.startsWith("/practice/matematik"),
  },
  {
    href: "/practice/sains",
    label: "Sains (1511)",
    shortLabel: "Sains",
    icon: FlaskConical,
    isActive: (pathname) => pathname.startsWith("/practice/sains"),
  },
  {
    href: "/practice/sejarah",
    label: "Sejarah (1249)",
    shortLabel: "Sejarah",
    icon: Landmark,
    isActive: (pathname) => pathname.startsWith("/practice/sejarah"),
  },
  {
    href: "/practice/bahasa-melayu",
    label: "Bahasa Melayu (1103)",
    shortLabel: "BM",
    icon: BookOpen,
    isActive: (pathname) => pathname.startsWith("/practice/bahasa-melayu"),
  },
  {
    href: "/practice/bahasa-inggeris",
    label: "Bahasa Inggeris (1119)",
    shortLabel: "BI",
    icon: Languages,
    isActive: (pathname) => pathname.startsWith("/practice/bahasa-inggeris"),
  },
];

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop slim vertical navigation rail */}
      <aside
        aria-label="Navigasi utama"
        className="sticky top-0 hidden h-screen w-20 shrink-0 flex-col items-center border-r border-slate-200 bg-white py-5 md:flex"
      >
        <Link
          href="/"
          title="SPM Study Lab — Utama"
          className="mb-6 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 via-blue-600 to-violet-600 text-white shadow-sm transition hover:scale-105"
        >
          <GraduationCap className="h-5 w-5" />
        </Link>

        <nav className="flex w-full flex-1 flex-col items-center gap-2 px-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.isActive(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                aria-current={active ? "page" : undefined}
                className={`flex w-full flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2.5 text-center transition ${
                  active
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="line-clamp-1 text-[11px] font-medium leading-tight">
                  {item.shortLabel}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-4 px-2 text-center">
          <span className="inline-block rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">
            KSSM
          </span>
        </div>
      </aside>

      {/* Mobile horizontal navigation bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur md:hidden">
        <div className="flex items-center gap-2 overflow-x-auto px-3 py-2.5">
          <Link
            href="/"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 text-white"
            aria-label="SPM Study Lab"
          >
            <GraduationCap className="h-4 w-4" />
          </Link>

          <nav className="flex items-center gap-1.5" aria-label="Navigasi mudah alih">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = item.isActive(pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.shortLabel}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
    </>
  );
}
