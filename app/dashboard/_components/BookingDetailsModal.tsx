"use client";

import {
  FaCalendarCheck,
  FaXmark,
} from "react-icons/fa6";
import type { BookingItem } from "../_lib/types";
import { Dropdown } from "@/app/components/ui";
import { useAdmin } from "../_lib/admin-context";

export default function BookingDetailsModal() {
  const {
    handleUpdateBookingStatus,
    selectedBooking,
    setSelectedBooking,
  } = useAdmin();

  return (
    <>
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white border border-[#ececf1] rounded-2xl w-full max-w-xl p-6 shadow-xl relative max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setSelectedBooking(null)}
              className="absolute top-5 right-5 text-[#71717a] hover:text-[#18181b] cursor-pointer"
            >
              <FaXmark className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3 mb-5">
              <div className="h-10 w-10 rounded-xl bg-[#eef3fb] text-[#1b4a9c] border border-[#dde6f5] flex items-center justify-center">
                <FaCalendarCheck className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-semibold text-[#18181b]">Booking Details</h3>
                  <span className="font-mono text-xs text-[#71717a]">
                    {selectedBooking.ref}
                  </span>
                </div>
                <p className="text-xs text-[#71717a]">
                  Placed on {new Date(selectedBooking.createdAt).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-xl bg-[#f7f7f9] border border-[#ececf1] space-y-2">
                <div className="font-bold text-[#18181b] text-sm">Patient Profile</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[#171717]">
                  <div>
                    <span className="text-[#71717a] block">Patient Name:</span>
                    <strong className="text-[#18181b]">{selectedBooking.name}</strong>
                  </div>
                  <div>
                    <span className="text-[#71717a] block">Phone:</span>
                    <span>{selectedBooking.phone}</span>
                  </div>
                  <div>
                    <span className="text-[#71717a] block">Email:</span>
                    <span>{selectedBooking.email || "Not specified"}</span>
                  </div>
                  <div>
                    <span className="text-[#71717a] block">Address / City:</span>
                    <span>
                      {selectedBooking.city || selectedBooking.addr
                        ? `${selectedBooking.city || ""} ${selectedBooking.addr || ""}`
                        : "Walk-in patient"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#f7f7f9] border border-[#ececf1] space-y-2">
                <div className="font-bold text-[#18181b] text-sm">Appointment Specs</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[#171717]">
                  <div>
                    <span className="text-[#71717a] block">Scheduled Date:</span>
                    <strong className="text-[#1b4a9c]">{selectedBooking.date}</strong>
                  </div>
                  <div>
                    <span className="text-[#71717a] block">Time Slot:</span>
                    <span>{selectedBooking.slot}</span>
                  </div>
                  <div>
                    <span className="text-[#71717a] block">Collection Mode:</span>
                    <span>{selectedBooking.mode}</span>
                  </div>
                  <div>
                    <span className="text-[#71717a] block">Payment Method:</span>
                    <span>{selectedBooking.pay}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#f7f7f9] border border-[#ececf1] space-y-2">
                <div className="font-bold text-[#18181b] text-sm">Booked Tests</div>
                <div className="divide-y divide-[#ececf1]">
                  {selectedBooking.tests.map((t, idx) => (
                    <div key={idx} className="py-2 flex items-center justify-between">
                      <div>
                        <div className="text-[#171717] font-semibold">{t.name}</div>
                        <div className="text-[10px] text-[#71717a] font-mono">{t.testId}</div>
                      </div>
                      <div className="font-bold text-[#18181b]">
                        {t.price !== undefined ? `Rs. ${t.price.toLocaleString()}` : "—"}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="pt-2 flex items-center justify-between font-semibold text-[#18181b] border-t border-[#ececf1] text-sm">
                  <span>Grand Total:</span>
                  <span className="text-red-600">
                    Rs. {selectedBooking.total?.toLocaleString() || 0}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl bg-[#eef3fb] border border-[#dde6f5]">
                <div>
                  <div className="font-bold text-[#18181b]">Advance Processing Status</div>
                  <div className="text-[11px] text-[#71717a]">
                    Change current stage of laboratory order
                  </div>
                </div>
                <Dropdown
                  value={selectedBooking.status}
                  onChange={(v) => handleUpdateBookingStatus(selectedBooking.ref, v)}
                  ariaLabel="Booking status"
                  className="min-w-[170px]"
                  options={[
                      { value: "Received", label: "Received", dot: "bg-amber-500" },
                      { value: "Confirmed", label: "Confirmed", dot: "bg-[#18181b]" },
                      { value: "Sample received", label: "Sample received", dot: "bg-[#1b4a9c]" },
                      { value: "Report ready", label: "Report ready", dot: "bg-emerald-500" },
                    ] as { value: BookingItem["status"]; label: string; dot: string }[]}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
