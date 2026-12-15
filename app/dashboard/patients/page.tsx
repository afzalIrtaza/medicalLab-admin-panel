"use client";

import { useState, useMemo } from "react";
import {
  FaRotate,
  FaTrashCan,
} from "react-icons/fa6";
import { Button, PageHeader, SearchBar } from "@/app/components/ui";
import { useAdmin } from "../_lib/admin-context";

export default function PatientsPage() {
  const {
    fetchUsers,
    handleToggleUserVerification,
    loadingUsers,
    setDeleteDialog,
    users,
  } = useAdmin();

  const [userSearch, setUserSearch] = useState("");

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      return (
        u.name?.toLowerCase().includes(userSearch.toLowerCase()) ||
        u.email?.toLowerCase().includes(userSearch.toLowerCase()) ||
        (u.phone && u.phone.includes(userSearch))
      );
    });
  }, [users, userSearch]);

  return (
          <div className="space-y-6 animate-in fade-in duration-200">
            <PageHeader
              title="Patients"
              description="Manage patient login accounts, email verification status, and profile records"
              actions={
                <Button
                  onClick={fetchUsers}
                  disabled={loadingUsers}
                  icon={<FaRotate className={`h-3 w-3 ${loadingUsers ? "animate-spin text-[#1b4a9c]" : ""}`} />}
                >
                  Refresh
                </Button>
              }
            />

            <SearchBar
              value={userSearch}
              onChange={setUserSearch}
              placeholder="Search registered patients by name, email or phone…"
            />

            <div className="rounded-2xl border border-[#ececf1] bg-white overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#ececf1] bg-[#f7f7f9] text-[11px] uppercase tracking-wider text-[#71717a]">
                      <th className="py-3 px-4 font-semibold">Patient Name</th>
                      <th className="py-3 px-4 font-semibold">Email</th>
                      <th className="py-3 px-4 font-semibold">Registered On</th>
                      <th className="py-3 px-4 font-semibold">Bookings</th>
                      <th className="py-3 px-4 font-semibold">Verification</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ececf1] text-xs">
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-[#71717a]">
                          {loadingUsers ? "Loading patients..." : "No patient accounts found."}
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((u) => (
                        <tr key={u._id} className="hover:bg-[#f7f7f9] transition">
                          <td className="py-3.5 px-4 font-bold text-[#171717]">{u.name}</td>
                          <td className="py-3.5 px-4 font-mono text-[#71717a]">{u.email}</td>
                          <td className="py-3.5 px-4 text-[#71717a]">
                            {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "N/A"}
                          </td>
                          <td className="py-3.5 px-4 font-medium text-[#171717]">
                            {Array.isArray(u.bookings) ? u.bookings.length : 0} booked
                          </td>
                          <td className="py-3.5 px-4">
                            <button
                              onClick={() => handleToggleUserVerification(u._id, Boolean(u.isVerified))}
                              className="inline-flex items-center gap-2 text-[12.5px] text-[#52525b] hover:text-[#18181b] hover:underline underline-offset-4 transition cursor-pointer"
                              title="Click to toggle verification status"
                            >
                              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${u.isVerified ? "bg-emerald-500" : "bg-amber-500"}`} />
                              <span>{u.isVerified ? "Verified" : "Unverified"}</span>
                            </button>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              onClick={() =>
                                setDeleteDialog({
                                  isOpen: true,
                                  type: "user",
                                  id: u._id,
                                  name: u.name || u.email,
                                })
                              }
                              className="p-1.5 rounded-lg border border-[#ececf1] text-red-600 hover:bg-red-50 transition cursor-pointer"
                              title="Delete Patient Record"
                            >
                              <FaTrashCan className="h-3.5 w-3.5" />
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
