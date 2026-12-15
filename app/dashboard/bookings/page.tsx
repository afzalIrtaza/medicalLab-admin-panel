"use client";

import { useState, useMemo } from "react";
import {
  FaRotate,
} from "react-icons/fa6";
import type { BookingItem } from "../_lib/types";
import { Button, Dropdown, PageHeader, SearchBar } from "@/app/components/ui";
import { useAdmin } from "../_lib/admin-context";

export default function BookingsPage() {
  const {
    bookingStatusFilter,
    bookings,
    fetchBookings,
    handleUpdateBookingStatus,
    loadingBookings,
    setBookingStatusFilter,
    setSelectedBooking,
  } = useAdmin();

  const [bookingSearch, setBookingSearch] = useState("");

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const matchSearch =
        b.ref?.toLowerCase().includes(bookingSearch.toLowerCase()) ||
        b.name?.toLowerCase().includes(bookingSearch.toLowerCase()) ||
        b.phone?.includes(bookingSearch) ||
        (b.email && b.email.toLowerCase().includes(bookingSearch.toLowerCase()));
      const matchStatus =
        bookingStatusFilter === "all" || b.status === bookingStatusFilter;
      return matchSearch && matchStatus;
    });
  }, [bookings, bookingSearch, bookingStatusFilter]);

  return (
          <div className="space-y-6 animate-in fade-in duration-200">
            <PageHeader
              title="Bookings"
              description="Inspect diagnostic appointments, patient details, and advance processing statuses"
              actions={
                <Button
                  onClick={fetchBookings}
                  disabled={loadingBookings}
                  icon={<FaRotate className={`h-3 w-3 ${loadingBookings ? "animate-spin text-[#1b4a9c]" : ""}`} />}
                >
                  Refresh
                </Button>
              }
            />

            <SearchBar
              value={bookingSearch}
              onChange={setBookingSearch}
              placeholder="Search by reference (MDX-…), patient name, or phone number…"
              filters={[
                {
                  label: "Status",
                  value: bookingStatusFilter,
                  onChange: setBookingStatusFilter,
                  options: [{ value: "all", label: "All statuses" }, ...[
                  { value: "Received", label: "Received", dot: "bg-amber-500" },
                  { value: "Confirmed", label: "Confirmed", dot: "bg-[#18181b]" },
                  { value: "Sample received", label: "Sample received", dot: "bg-[#1b4a9c]" },
                  { value: "Report ready", label: "Report ready", dot: "bg-emerald-500" },
                ]],
                },
              ]}
            />

            <div className="rounded-2xl border border-[#ececf1] bg-white overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#ececf1] bg-[#f7f7f9] text-[11px] uppercase tracking-wider text-[#71717a]">
                      <th className="py-3 px-4 font-semibold">Reference ID</th>
                      <th className="py-3 px-4 font-semibold">Patient Name</th>
                      <th className="py-3 px-4 font-semibold">Date & Slot</th>
                      <th className="py-3 px-4 font-semibold">Tests Booked</th>
                      <th className="py-3 px-4 font-semibold">Amount</th>
                      <th className="py-3 px-4 font-semibold">Status Update</th>
                      <th className="py-3 px-4 font-semibold text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ececf1] text-xs">
                    {filteredBookings.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-[#71717a]">
                          {loadingBookings ? "Loading bookings..." : "No matching bookings found."}
                        </td>
                      </tr>
                    ) : (
                      filteredBookings.map((b) => (
                        <tr key={b.ref} className="hover:bg-[#f7f7f9] transition">
                          <td className="py-3.5 px-4 font-mono font-bold text-[#1b4a9c]">{b.ref}</td>
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-[#171717]">{b.name}</div>
                            <div className="text-[11px] text-[#71717a] flex items-center gap-1.5">
                              <span>{b.phone}</span>
                              {b.city && <span>• {b.city}</span>}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-[#171717]">
                            <div className="font-medium">{b.date}</div>
                            <div className="text-[11px] text-[#71717a]">{b.slot}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-[#171717]">
                              {b.tests.length} {b.tests.length === 1 ? "Test" : "Tests"}
                            </div>
                            <div className="text-[11px] text-[#71717a] line-clamp-1 max-w-[180px]">
                              {b.tests.map((t) => t.name).join(", ")}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-bold text-[#18181b]">
                            Rs. {b.total?.toLocaleString() || 0}
                          </td>
                          <td className="py-3.5 px-4">
                            <Dropdown
                              size="sm"
                              value={b.status}
                              onChange={(v) => handleUpdateBookingStatus(b.ref, v)}
                              ariaLabel={`Status for ${b.ref}`}
                              className="min-w-[150px]"
                              options={[
                                  { value: "Received", label: "Received", dot: "bg-amber-500" },
                                  { value: "Confirmed", label: "Confirmed", dot: "bg-[#18181b]" },
                                  { value: "Sample received", label: "Sample received", dot: "bg-[#1b4a9c]" },
                                  { value: "Report ready", label: "Report ready", dot: "bg-emerald-500" },
                                ] as { value: BookingItem["status"]; label: string; dot: string }[]}
                            />
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              onClick={() => setSelectedBooking(b)}
                              className="text-[12.5px] font-medium text-[#1b4a9c] hover:underline underline-offset-4 cursor-pointer"
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
  );
}
