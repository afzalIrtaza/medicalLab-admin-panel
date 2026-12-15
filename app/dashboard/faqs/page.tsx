"use client";

import { useState, useMemo } from "react";
import {
  FaPenToSquare,
  FaPlus,
  FaRotate,
  FaTrashCan,
} from "react-icons/fa6";
import { Button, PageHeader, SearchBar } from "@/app/components/ui";
import { useAdmin } from "../_lib/admin-context";

export default function FaqsPage() {
  const {
    faqs,
    fetchFaqs,
    loadingFaqs,
    openCreateFaqModal,
    openEditFaqModal,
    setDeleteDialog,
  } = useAdmin();

  const [faqSearch, setFaqSearch] = useState("");

  const filteredFaqs = useMemo(() => {
    return faqs.filter((f) => {
      return (
        f.q?.toLowerCase().includes(faqSearch.toLowerCase()) ||
        f.a?.toLowerCase().includes(faqSearch.toLowerCase()) ||
        f.faqId?.toLowerCase().includes(faqSearch.toLowerCase())
      );
    });
  }, [faqs, faqSearch]);

  return (
          <div className="space-y-6 animate-in fade-in duration-200">
            <PageHeader
              title="Frequently asked questions"
              description="Manage FAQ entries displayed on the patient portal homepage"
              actions={
                <>
                  <Button
                    variant="icon"
                    onClick={fetchFaqs}
                    disabled={loadingFaqs}
                    title="Reload FAQs"
                    aria-label="Reload FAQs"
                    icon={<FaRotate className={`h-3.5 w-3.5 ${loadingFaqs ? "animate-spin text-[#1b4a9c]" : ""}`} />}
                  />
                  <Button variant="primary" onClick={openCreateFaqModal} icon={<FaPlus className="h-3 w-3" />}>
                    Add new FAQ
                  </Button>
                </>
              }
            />

            <SearchBar
              value={faqSearch}
              onChange={setFaqSearch}
              placeholder="Search FAQs by question or answer…"
            />

            <div className="rounded-2xl border border-[#ececf1] bg-white overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#ececf1] bg-[#f7f7f9] text-[11px] uppercase tracking-wider text-[#71717a]">
                      <th className="py-3 px-4 font-semibold">Order</th>
                      <th className="py-3 px-4 font-semibold">FAQ ID</th>
                      <th className="py-3 px-4 font-semibold">Question</th>
                      <th className="py-3 px-4 font-semibold">Answer</th>
                      <th className="py-3 px-4 font-semibold">Icon</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ececf1] text-xs">
                    {filteredFaqs.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-[#71717a]">
                          {loadingFaqs ? "Loading FAQs..." : "No FAQs matched your criteria."}
                        </td>
                      </tr>
                    ) : (
                      filteredFaqs.map((f) => (
                        <tr key={f.faqId || f._id} className="hover:bg-[#f7f7f9] transition">
                          <td className="py-3.5 px-4 font-bold text-[#18181b]">
                            #{f.order}
                          </td>
                          <td className="py-3.5 px-4 font-mono font-semibold text-[#1b4a9c]">
                            {f.faqId}
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-[#171717] max-w-[250px]">
                            <div className="line-clamp-2">{f.q}</div>
                          </td>
                          <td className="py-3.5 px-4 text-[#71717a] max-w-[300px]">
                            <div className="line-clamp-2">{f.a}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-mono text-[11.5px] text-[#71717a]">{f.icon}</span>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => openEditFaqModal(f)}
                                className="p-1.5 rounded-lg border border-[#ececf1] text-[#1b4a9c] hover:bg-[#eef3fb] transition cursor-pointer"
                                title="Edit FAQ"
                              >
                                <FaPenToSquare className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() =>
                                  setDeleteDialog({
                                    isOpen: true,
                                    type: "faq",
                                    id: f.faqId,
                                    name: f.q,
                                  })
                                }
                                className="p-1.5 rounded-lg border border-[#ececf1] text-red-600 hover:bg-red-50 transition cursor-pointer"
                                title="Delete FAQ"
                              >
                                <FaTrashCan className="h-3.5 w-3.5" />
                              </button>
                            </div>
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
