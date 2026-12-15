"use client";

import {
  FaCalendarDays,
  FaCircleQuestion,
  FaClock,
  FaCreditCard,
  FaFlask,
  FaLock,
  FaMagnifyingGlass,
  FaXmark,
} from "react-icons/fa6";
import { Dropdown } from "@/app/components/ui";
import { useAdmin } from "../_lib/admin-context";

export default function FaqFormModal() {
  const {
    faqFormData,
    handleSaveFaq,
    isEditingFaq,
    setFaqFormData,
    setShowFaqModal,
    showFaqModal,
    submittingFaq,
  } = useAdmin();

  return (
    <>
      {showFaqModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white border border-[#ececf1] rounded-2xl w-full max-w-lg p-6 sm:p-7 shadow-xl relative max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowFaqModal(false)}
              className="absolute top-5 right-5 text-[#71717a] hover:text-[#18181b] cursor-pointer"
            >
              <FaXmark className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2.5 mb-5">
              <div className="h-10 w-10 rounded-xl bg-cyan-50 text-cyan-600 border border-cyan-200 flex items-center justify-center">
                <FaCircleQuestion className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-[#18181b]">
                  {isEditingFaq ? "Edit FAQ" : "Add New FAQ"}
                </h3>
                <p className="text-xs text-[#71717a]">
                  Manage frequently asked questions shown on the homepage
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveFaq} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-black mb-1">
                    FAQ ID (slug) *
                  </label>
                  <input
                    type="text"
                    required
                    disabled={isEditingFaq}
                    placeholder="e.g. faq-7"
                    value={faqFormData.faqId}
                    onChange={(e) =>
                      setFaqFormData({ ...faqFormData, faqId: e.target.value })
                    }
                    className="h-11 w-full rounded-xl border border-[#ececf1] px-3.5 text-xs text-[#171717] outline-none focus:border-[#1b4a9c] font-mono disabled:bg-[#f7f7f9] disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-black mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min="1"
                    placeholder="e.g. 7"
                    value={faqFormData.order}
                    onChange={(e) =>
                      setFaqFormData({ ...faqFormData, order: e.target.value })
                    }
                    className="h-11 w-full rounded-xl border border-[#ececf1] px-3.5 text-xs text-[#171717] outline-none focus:border-[#1b4a9c]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-black mb-1">
                  Question *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. How long does the test take?"
                  value={faqFormData.q}
                  onChange={(e) =>
                    setFaqFormData({ ...faqFormData, q: e.target.value })
                  }
                  className="h-11 w-full rounded-xl border border-[#ececf1] px-3.5 text-xs text-[#171717] outline-none focus:border-[#1b4a9c]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-black mb-1">
                  Answer *
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="The detailed answer to the question..."
                  value={faqFormData.a}
                  onChange={(e) =>
                    setFaqFormData({ ...faqFormData, a: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#ececf1] p-3 text-xs text-[#171717] outline-none focus:border-[#1b4a9c] resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-black mb-1">
                    Icon Name
                  </label>
                  <Dropdown
                    size="lg"
                    fullWidth
                    value={faqFormData.icon}
                    onChange={(v) => setFaqFormData({ ...faqFormData, icon: v })}
                    options={[
                      { value: "FaCircleQuestion", label: "Question Circle", icon: <FaCircleQuestion className="h-3 w-3 text-[#71717a]" /> },
                      { value: "FaCalendarDays", label: "Calendar", icon: <FaCalendarDays className="h-3 w-3 text-[#71717a]" /> },
                      { value: "FaMagnifyingGlass", label: "Search", icon: <FaMagnifyingGlass className="h-3 w-3 text-[#71717a]" /> },
                      { value: "FaLock", label: "Lock", icon: <FaLock className="h-3 w-3 text-[#71717a]" /> },
                      { value: "FaFlask", label: "Flask", icon: <FaFlask className="h-3 w-3 text-[#71717a]" /> },
                      { value: "FaCreditCard", label: "Credit Card", icon: <FaCreditCard className="h-3 w-3 text-[#71717a]" /> },
                      { value: "FaClock", label: "Clock", icon: <FaClock className="h-3 w-3 text-[#71717a]" /> },
                    ]}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-black mb-1">
                    Image URL (optional)
                  </label>
                  <input
                    type="text"
                    placeholder="https://..."
                    value={faqFormData.img}
                    onChange={(e) =>
                      setFaqFormData({ ...faqFormData, img: e.target.value })
                    }
                    className="h-11 w-full rounded-xl border border-[#ececf1] px-3.5 text-xs text-[#171717] outline-none focus:border-[#1b4a9c]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#ececf1]">
                <button
                  type="button"
                  onClick={() => setShowFaqModal(false)}
                  className="rounded-full px-5 py-2.5 text-xs font-semibold text-[#71717a] hover:bg-[#eef3fb] border border-[#ececf1] transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingFaq}
                  className="rounded-full bg-[#18181b] hover:bg-[#3f3f46] px-6 py-2.5 text-xs font-bold text-white transition disabled:opacity-60 shadow-sm cursor-pointer"
                >
                  {submittingFaq
                    ? "Saving..."
                    : isEditingFaq
                    ? "Save Changes"
                    : "Create FAQ"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
