"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FaChevronRight,
  FaCircleQuestion,
  FaCircleUser,
  FaRightFromBracket,
  FaRotate,
} from "react-icons/fa6";
import { useAdmin } from "../_lib/admin-context";
import { NAV_ORDER, ROUTES, tabForPath } from "../_lib/routes";
import type { TabType } from "../_lib/types";

/** Header + sidebar + breadcrumb wrapped around every /dashboard page. */
export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const active = tabForPath(pathname);
  const { admin, tests, bookings, users, posts, faqs, refreshAll, handleLogout } = useAdmin();

  const counts: Partial<Record<TabType, number>> = {
    tests: tests.length,
    bookings: bookings.length,
    users: users.length,
    posts: posts.length,
    faqs: faqs.length,
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f6fa] text-[#171717]">
      {/* ===================== TOP HEADER ===================== */}
      <header className="sticky top-0 z-30 border-b border-[#ececf1] bg-white/90 backdrop-blur-md">
        <div className="flex h-16 w-full items-center justify-between gap-6 px-[25px]">
          <Link href={ROUTES.overview.href} className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1b4a9c] text-[13px] font-bold text-white">
              M
            </span>
            <span className="text-[15px] font-bold tracking-[0.18em] text-[#18181b]">
              OMI ME<span className="text-[#e0232f]">DX</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {NAV_ORDER.filter((k) => ROUTES[k].inHeader).map((k) => (
              <Link
                key={k}
                href={ROUTES[k].href}
                className={`rounded-full px-4 py-2 text-[13px] transition-colors ${
                  active === k ? "font-semibold text-[#18181b]" : "text-[#52525b] hover:text-[#18181b]"
                }`}
              >
                {ROUTES[k].short}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={refreshAll}
              title="Refresh all records"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#ececf1] text-[#52525b] hover:text-[#18181b] hover:bg-[#f7f7f9] transition cursor-pointer"
            >
              <FaRotate className="h-3.5 w-3.5" />
            </button>
            <Link
              href={ROUTES.faqs.href}
              title="FAQs"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#ececf1] text-[#52525b] hover:text-[#18181b] hover:bg-[#f7f7f9] transition"
            >
              <FaCircleQuestion className="h-4 w-4" />
            </Link>
            <div className="flex items-center gap-2 rounded-full border border-[#ececf1] bg-white py-1 pl-1.5 pr-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#eef3fb] text-[#1b4a9c]">
                <FaCircleUser className="h-4 w-4" />
              </span>
              <span className="hidden sm:inline text-[13px] font-medium text-[#18181b]">
                {admin?.name || "Admin"}
              </span>
              <span className="h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-emerald-100" />
            </div>
          </div>
        </div>
      </header>

      <div className="flex w-full flex-1 gap-8 px-[25px] py-6">
        {/* ===================== SIDEBAR ===================== */}
        <aside className="hidden lg:flex w-56 shrink-0 flex-col">
          <div className="sticky top-24 flex flex-col gap-1">
            {NAV_ORDER.map((k) => {
              const { href, label, icon: Icon } = ROUTES[k];
              const isActive = active === k;
              return (
                <Link
                  key={k}
                  href={href}
                  className={`group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] transition ${
                    isActive
                      ? "bg-white font-semibold text-[#18181b] shadow-[0_1px_3px_rgba(24,24,27,0.08)]"
                      : "text-[#52525b] hover:bg-white/70 hover:text-[#18181b]"
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${isActive ? "text-[#1b4a9c]" : "text-[#a1a1aa] group-hover:text-[#52525b]"}`}
                  />
                  <span className="flex-1">{label}</span>
                  {counts[k] !== undefined && (
                    <span
                      className={`min-w-6 rounded-full px-1.5 py-0.5 text-center text-[10px] font-semibold ${
                        isActive ? "bg-[#eef3fb] text-[#1b4a9c]" : "bg-[#e8edf4] text-[#71717a]"
                      }`}
                    >
                      {counts[k]}
                    </span>
                  )}
                </Link>
              );
            })}

            <div className="my-3 h-px bg-[#e2e7ef]" />

            <button
              onClick={handleLogout}
              className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] text-[#52525b] hover:bg-white/70 hover:text-red-600 transition cursor-pointer"
            >
              <FaRightFromBracket className="h-3.5 w-3.5 text-[#a1a1aa]" />
              <span>Log out</span>
            </button>
          </div>
        </aside>

        {/* ===================== PAGE CONTENT ===================== */}
        <main className="min-w-0 flex-1 pb-10">
          {/* Mobile nav */}
          <nav className="lg:hidden -mx-1 mb-5 flex items-center gap-1.5 overflow-x-auto px-1 pb-1">
            {NAV_ORDER.map((k) => (
              <Link
                key={k}
                href={ROUTES[k].href}
                className={`whitespace-nowrap rounded-full px-3.5 py-2 text-xs transition ${
                  active === k
                    ? "bg-[#18181b] font-semibold text-white"
                    : "bg-white text-[#52525b] border border-[#ececf1]"
                }`}
              >
                {ROUTES[k].label}
              </Link>
            ))}
            <button
              onClick={handleLogout}
              className="whitespace-nowrap rounded-full border border-[#ececf1] bg-white px-3.5 py-2 text-xs text-red-600 cursor-pointer"
            >
              Log out
            </button>
          </nav>

          {/* Breadcrumb */}
          <div className="mb-5 flex items-center gap-2 text-xs">
            <Link href={ROUTES.overview.href} className="text-[#a1a1aa] hover:text-[#52525b]">
              Admin
            </Link>
            <FaChevronRight className="h-2.5 w-2.5 text-[#d4d4d8]" />
            <span className="font-medium text-[#18181b]">{ROUTES[active].label}</span>
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}
