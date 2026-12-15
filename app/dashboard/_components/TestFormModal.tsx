"use client";

import {
  FaFlask,
  FaXmark,
} from "react-icons/fa6";
import { useAdmin } from "../_lib/admin-context";

export default function TestFormModal() {
  const {
    handleSaveTest,
    isEditingTest,
    setShowTestModal,
    setTestFormData,
    showTestModal,
    submittingTest,
    testFormData,
  } = useAdmin();

  return (
    <>
      {showTestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white border border-[#ececf1] rounded-2xl w-full max-w-lg p-6 sm:p-7 shadow-xl relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowTestModal(false)}
              className="absolute top-5 right-5 text-[#71717a] hover:text-[#18181b] cursor-pointer"
            >
              <FaXmark className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2.5 mb-5">
              <div className="h-10 w-10 rounded-xl bg-[#eef3fb] text-[#1b4a9c] border border-[#dde6f5] flex items-center justify-center">
                <FaFlask className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-[#18181b]">
                  {isEditingTest ? "Edit Diagnostic Test" : "Add New Diagnostic Test"}
                </h3>
                <p className="text-xs text-[#71717a]">
                  Configure test identifier, clinical title, category, and fee
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveTest} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-black mb-1">
                  Unique Test ID (slug) *
                </label>
                <input
                  type="text"
                  required
                  disabled={isEditingTest}
                  placeholder="e.g. pcr-hcv-qual"
                  value={testFormData.testId}
                  onChange={(e) =>
                    setTestFormData({ ...testFormData, testId: e.target.value })
                  }
                  className="h-11 w-full rounded-xl border border-[#ececf1] px-3.5 text-xs text-[#171717] outline-none focus:border-[#1b4a9c] font-mono disabled:bg-[#f7f7f9] disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-black mb-1">
                  Test Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. HCV RNA PCR Qualitative"
                  value={testFormData.name}
                  onChange={(e) =>
                    setTestFormData({ ...testFormData, name: e.target.value })
                  }
                  className="h-11 w-full rounded-xl border border-[#ececf1] px-3.5 text-xs text-[#171717] outline-none focus:border-[#1b4a9c]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-black mb-1">
                    Category *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. PCR & Molecular"
                    value={testFormData.cat}
                    onChange={(e) =>
                      setTestFormData({ ...testFormData, cat: e.target.value })
                    }
                    className="h-11 w-full rounded-xl border border-[#ececf1] px-3.5 text-xs text-[#171717] outline-none focus:border-[#1b4a9c]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-black mb-1">
                    Price in PKR
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g. 6500"
                    value={testFormData.price}
                    onChange={(e) =>
                      setTestFormData({ ...testFormData, price: e.target.value })
                    }
                    className="h-11 w-full rounded-xl border border-[#ececf1] px-3.5 text-xs text-[#171717] outline-none focus:border-[#1b4a9c]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-black mb-1">
                  Clinical Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Details regarding sample type, turnaround time, clinical rationale..."
                  value={testFormData.desc}
                  onChange={(e) =>
                    setTestFormData({ ...testFormData, desc: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#ececf1] p-3 text-xs text-[#171717] outline-none focus:border-[#1b4a9c] resize-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="testSoon"
                  checked={testFormData.soon}
                  onChange={(e) =>
                    setTestFormData({ ...testFormData, soon: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-[#ececf1] text-red-600 focus:ring-[#1b4a9c] cursor-pointer"
                />
                <label htmlFor="testSoon" className="text-xs text-[#171717] cursor-pointer">
                  Mark as <strong>Coming Soon</strong> (Not yet bookable)
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#ececf1]">
                <button
                  type="button"
                  onClick={() => setShowTestModal(false)}
                  className="rounded-full px-5 py-2.5 text-xs font-semibold text-[#71717a] hover:bg-[#eef3fb] border border-[#ececf1] transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingTest}
                  className="rounded-full bg-[#18181b] hover:bg-[#3f3f46] px-6 py-2.5 text-xs font-bold text-white transition disabled:opacity-60 shadow-sm cursor-pointer"
                >
                  {submittingTest
                    ? "Saving..."
                    : isEditingTest
                    ? "Save Changes"
                    : "Create Test"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
