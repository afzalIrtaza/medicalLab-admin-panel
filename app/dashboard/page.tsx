"use client";

import { useState, useEffect } from "react";
import {
  FaCalendarCheck,
  FaCalendarDays,
  FaCircleQuestion,
  FaClock,
  FaFlask,
  FaMoneyBillWave,
  FaNewspaper,
  FaPlus,
  FaRotate,
  FaShieldHalved,
  FaUserShield,
  FaUsers,
} from "react-icons/fa6";
import type { IconType } from "react-icons";
import type { TabType } from "./_lib/types";
import { initials } from "./_lib/utils";
import { StatusDot } from "@/app/components/ui";
import { useAdmin } from "./_lib/admin-context";

export default function OverviewPage() {
  const {
    admin,
    bookings,
    confirmedBookingsCount,
    faqs,
    goTo,
    openCreateFaqModal,
    openCreatePostModal,
    openCreateTestModal,
    pendingBookings,
    posts,
    refreshAll,
    setBookingStatusFilter,
    setSelectedBooking,
    tests,
    totalRevenue,
    users,
  } = useAdmin();

  // Read the clock in an effect: reading it during render breaks prerendering
  const [todayLabel, setTodayLabel] = useState("");
  useEffect(() => {
    setTodayLabel(new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }));
  }, []);

  const kpis: { label: string; value: string | number; sub: string; icon: IconType; tab: TabType }[] = [
    { label: "Total tests", value: tests.length, sub: `${tests.filter((t) => !t.soon).length} active · ${tests.filter((t) => t.soon).length} coming soon`, icon: FaFlask, tab: "tests" },
    { label: "Bookings", value: bookings.length, sub: `${confirmedBookingsCount} confirmed · ${pendingBookings} pending`, icon: FaCalendarCheck, tab: "bookings" },
    { label: "Patients", value: users.length, sub: `${users.filter((u) => u.isVerified).length} verified · ${users.filter((u) => !u.isVerified).length} unverified`, icon: FaUsers, tab: "users" },
    { label: "Revenue", value: `Rs. ${totalRevenue.toLocaleString()}`, sub: "Across all booked orders", icon: FaMoneyBillWave, tab: "bookings" },
    { label: "Posts", value: posts.length, sub: `${posts.filter((p) => p.type === "Research").length} research · ${posts.filter((p) => p.type === "Blog").length} blog · ${posts.filter((p) => p.type === "News").length} news`, icon: FaNewspaper, tab: "posts" },
    { label: "FAQs", value: faqs.length, sub: "Shown on the homepage", icon: FaCircleQuestion, tab: "faqs" },
  ];

  return (
          <div className="space-y-7 animate-in fade-in duration-200">
            {/* Hero banner */}
            <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#2a5cb8] via-[#1b4a9c] to-[#12326b] px-7 py-7 sm:px-9 sm:py-8 text-white">
              {/* Decorative shapes */}
              <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-white/10" />
              <div className="pointer-events-none absolute right-24 -bottom-24 h-56 w-56 rounded-full bg-white/10" />
              <div className="pointer-events-none absolute right-10 top-1/2 hidden sm:flex -translate-y-1/2 items-center justify-center">
                <div className="flex h-36 w-36 items-center justify-center rounded-[32px] bg-white/15 backdrop-blur-sm ring-1 ring-white/25 rotate-6">
                  <FaFlask className="h-16 w-16 text-white/90 -rotate-6" />
                </div>
              </div>

              <div className="relative max-w-[460px]">
                <p className="text-[13px] text-white/80">Your workspace</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-3">
                  <h1 className="text-[30px] sm:text-[36px] font-semibold leading-tight tracking-tight">
                    Lab Admin Console
                  </h1>
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-white/85">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                    Active
                  </span>
                </div>
                <div className="mt-6 space-y-2.5 text-[13px] text-white/90">
                  <div className="flex items-center gap-2.5">
                    <FaCalendarDays className="h-3.5 w-3.5 text-white/80" />
                    <span>
                      Today: <strong className="font-semibold text-white">{todayLabel}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <FaUserShield className="h-3.5 w-3.5 text-white/80" />
                    <span>
                      Signed in as:{" "}
                      <strong className="font-semibold text-white">{admin?.name || "Admin"}</strong>
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* Next action */}
            <section>
              <h2 className="mb-3 text-[13px] font-medium text-[#52525b]">Next Action</h2>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#ececf1] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1b4a9c] text-white">
                      {pendingBookings > 0 ? (
                        <FaRotate className="h-3 w-3" />
                      ) : (
                        <FaPlus className="h-3 w-3" />
                      )}
                    </span>
                    <h3 className="text-[17px] font-semibold text-[#18181b]">
                      {pendingBookings > 0 ? "Review pending bookings" : "Expand the test catalog"}
                    </h3>
                  </div>
                  <p className="mt-1.5 text-[13px] text-[#71717a]">
                    {pendingBookings > 0
                      ? `${pendingBookings} booking${pendingBookings === 1 ? " is" : "s are"} waiting for confirmation — process them to keep patients on schedule.`
                      : "All bookings are processed — add a new diagnostic test to grow the catalog."}
                  </p>
                </div>
                <button
                  onClick={() => {
                    if (pendingBookings > 0) {
                      setBookingStatusFilter("Received");
                      goTo("bookings");
                    } else {
                      openCreateTestModal();
                    }
                  }}
                  className="shrink-0 rounded-xl bg-[#e0232f] px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-[#c41b27] transition cursor-pointer"
                >
                  {pendingBookings > 0 ? "Review now" : "Add test"}
                </button>
              </div>
            </section>

            {/* KPI cards */}
            <section className="grid grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-4">
              {kpis.map((kpi) => {
                const Icon = kpi.icon;
                return (
                  <button
                    key={kpi.label}
                    onClick={() => goTo(kpi.tab)}
                    className="group rounded-2xl border border-[#ececf1] bg-white p-5 text-left transition hover:border-[#c9d7ee] hover:shadow-[0_4px_16px_rgba(27,74,156,0.08)] cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-medium text-[#71717a]">{kpi.label}</span>
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#eef3fb] text-[#1b4a9c]">
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                    </div>
                    <div className="mt-3 text-[26px] font-semibold tracking-tight text-[#18181b]">
                      {kpi.value}
                    </div>
                    <div className="mt-1 text-[11.5px] text-[#a1a1aa]">{kpi.sub}</div>
                  </button>
                );
              })}
            </section>

            {/* Recent bookings — "treatment plan" style */}
            <section className="rounded-[24px] border border-[#ececf1] bg-white p-5 sm:p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1b4a9c] text-white">
                    <FaCalendarCheck className="h-3.5 w-3.5" />
                  </span>
                  <h2 className="text-[20px] font-semibold text-[#18181b]">Recent bookings</h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={refreshAll}
                    title="Refresh"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[#ececf1] text-[#52525b] hover:bg-[#f7f7f9] transition cursor-pointer"
                  >
                    <FaRotate className="h-3 w-3" />
                  </button>
                  <button
                    onClick={() => goTo("bookings")}
                    className="rounded-full border border-[#ececf1] px-3.5 py-1.5 text-[12px] font-medium text-[#18181b] hover:bg-[#f7f7f9] transition cursor-pointer"
                  >
                    All bookings ({bookings.length})
                  </button>
                </div>
              </div>

              {bookings.length === 0 ? (
                <div className="rounded-2xl bg-[#f7f7f9] py-12 text-center text-sm text-[#71717a]">
                  No bookings placed yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {bookings.slice(0, 5).map((b) => (
                    <button
                      key={b.ref}
                      onClick={() => setSelectedBooking(b)}
                      className="w-full rounded-2xl bg-[#f7f7f9] p-4 text-left transition hover:bg-[#eef3fb] cursor-pointer"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[13px] font-semibold text-[#1b4a9c] ring-1 ring-[#ececf1]">
                            {initials(b.name)}
                          </span>
                          <div>
                            <div className="text-[14px] font-semibold text-[#18181b]">{b.name}</div>
                            <div className="text-[12px] text-[#a1a1aa]">
                              <span className="font-mono">{b.ref}</span> · {b.phone}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 text-[12px] text-[#a1a1aa]">
                          <FaClock className="h-3 w-3" />
                          <span>
                            {b.date} · {b.slot}
                          </span>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-[12px] font-semibold text-[#18181b]">Tests booked:</div>
                          <p className="mt-0.5 line-clamp-1 text-[12.5px] text-[#71717a]">
                            {b.tests.map((t) => t.name).join(", ")}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <StatusDot color={b.status === "Report ready" ? "bg-emerald-500" : b.status === "Sample received" ? "bg-[#1b4a9c]" : b.status === "Confirmed" ? "bg-[#18181b]" : "bg-amber-500"}>{b.status}</StatusDot>
                          <span className="text-[13px] font-semibold text-[#18181b]">
                            Rs. {b.total?.toLocaleString() || 0}
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* Quick operations */}
            <section>
              <h2 className="mb-3 text-[13px] font-medium text-[#52525b]">Quick Operations</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { label: "New diagnostic test", icon: FaFlask, onClick: openCreateTestModal },
                  { label: "New post", icon: FaNewspaper, onClick: openCreatePostModal },
                  { label: "New FAQ", icon: FaCircleQuestion, onClick: openCreateFaqModal },
                ].map((op) => {
                  const Icon = op.icon;
                  return (
                    <button
                      key={op.label}
                      onClick={op.onClick}
                      className="flex items-center justify-between rounded-2xl border border-[#ececf1] bg-white px-4 py-3.5 text-left transition hover:border-[#c9d7ee] cursor-pointer"
                    >
                      <span className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#eef3fb] text-[#1b4a9c]">
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <span className="text-[13px] font-semibold text-[#18181b]">{op.label}</span>
                      </span>
                      <FaPlus className="h-3 w-3 text-[#a1a1aa]" />
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Admin note */}
            <div className="flex items-start gap-3 rounded-2xl border border-[#dde6f5] bg-[#f4f7fb] p-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#1b4a9c] text-white">
                <FaShieldHalved className="h-3.5 w-3.5" />
              </span>
              <p className="text-[12.5px] leading-relaxed text-[#52525b]">
                Signed in as <strong className="text-[#18181b]">{admin?.name || "Admin"}</strong>
                {admin?.email ? ` (${admin.email})` : ""}. Public admin registrations are permanently restricted.
              </p>
            </div>
          </div>
  );
}
