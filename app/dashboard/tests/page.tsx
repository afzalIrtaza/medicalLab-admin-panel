"use client";

import { useState, useMemo } from "react";
import {
  FaFileImport,
  FaPenToSquare,
  FaPlus,
  FaRotate,
  FaTrashCan,
} from "react-icons/fa6";
import { Button, PageHeader, SearchBar, StatusDot } from "@/app/components/ui";
import { useAdmin } from "../_lib/admin-context";

export default function TestsPage() {
  const {
    fetchTests,
    goTo,
    loadingTests,
    openCreateTestModal,
    openEditTestModal,
    setDeleteDialog,
    setImportTargetType,
    testCategories,
    tests,
  } = useAdmin();

  const [testSearch, setTestSearch] = useState("");
  const [testCatFilter, setTestCatFilter] = useState("all");

  const filteredTests = useMemo(() => {
    return tests.filter((t) => {
      const matchSearch =
        t.name?.toLowerCase().includes(testSearch.toLowerCase()) ||
        t.testId?.toLowerCase().includes(testSearch.toLowerCase()) ||
        t.cat?.toLowerCase().includes(testSearch.toLowerCase());
      const matchCat =
        testCatFilter === "all" ||
        t.cat?.toLowerCase() === testCatFilter.toLowerCase();
      return matchSearch && matchCat;
    });
  }, [tests, testSearch, testCatFilter]);

  return (
          <div className="space-y-6 animate-in fade-in duration-200">
            <PageHeader
              title="Diagnostic tests"
              description="Manage test names, pricing, categories, and availability on the patient portal"
              actions={
                <>
                  <Button
                    variant="icon"
                    onClick={fetchTests}
                    disabled={loadingTests}
                    title="Reload tests"
                    aria-label="Reload tests"
                    icon={<FaRotate className={`h-3.5 w-3.5 ${loadingTests ? "animate-spin text-[#1b4a9c]" : ""}`} />}
                  />
                  <Button
                    onClick={() => {
                      setImportTargetType("tests");
                      goTo("import");
                    }}
                    title="Import tests from Excel or CSV file"
                    icon={<FaFileImport className="h-3.5 w-3.5" />}
                  >
                    Import CSV / Excel
                  </Button>
                  <Button variant="primary" onClick={openCreateTestModal} icon={<FaPlus className="h-3 w-3" />}>
                    Add new test
                  </Button>
                </>
              }
            />

            <SearchBar
              value={testSearch}
              onChange={setTestSearch}
              placeholder="Search test by name, ID, or category…"
              filters={[
                {
                  label: "Category",
                  value: testCatFilter,
                  onChange: setTestCatFilter,
                  options: [
                    { value: "all", label: "All categories" },
                    ...testCategories.map((c) => ({ value: c, label: c })),
                  ],
                },
              ]}
            />

            <div className="rounded-2xl border border-[#ececf1] bg-white overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#ececf1] bg-[#f7f7f9] text-[11px] uppercase tracking-wider text-[#71717a]">
                      <th className="py-3 px-4 font-semibold">Test ID</th>
                      <th className="py-3 px-4 font-semibold">Test Name</th>
                      <th className="py-3 px-4 font-semibold">Category</th>
                      <th className="py-3 px-4 font-semibold">Fee (PKR)</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ececf1] text-xs">
                    {filteredTests.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-[#71717a]">
                          {loadingTests ? "Loading tests..." : "No tests matched your criteria."}
                        </td>
                      </tr>
                    ) : (
                      filteredTests.map((t) => (
                        <tr key={t.testId || t._id} className="hover:bg-[#f7f7f9] transition">
                          <td className="py-3.5 px-4 font-mono font-semibold text-[#1b4a9c]">
                            {t.testId}
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-[#171717]">
                            <div>{t.name}</div>
                            {t.desc && (
                              <div className="text-[11px] text-[#71717a] font-normal line-clamp-1 max-w-sm">
                                {t.desc}
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="text-[12.5px] text-[#52525b]">{t.cat}</span>
                          </td>
                          <td className="py-3.5 px-4 font-bold text-[#18181b]">
                            {t.price !== undefined ? `Rs. ${t.price.toLocaleString()}` : "Contact lab"}
                          </td>
                          <td className="py-3.5 px-4">
                            {t.soon ? (
                              <StatusDot color="bg-amber-500">Coming soon</StatusDot>
                            ) : (
                              <StatusDot color="bg-emerald-500" strong>Active</StatusDot>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => openEditTestModal(t)}
                                className="p-1.5 rounded-lg border border-[#ececf1] text-[#1b4a9c] hover:bg-[#eef3fb] transition cursor-pointer"
                                title="Edit Test Details"
                              >
                                <FaPenToSquare className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() =>
                                  setDeleteDialog({
                                    isOpen: true,
                                    type: "test",
                                    id: t.testId || t._id!,
                                    name: t.name,
                                  })
                                }
                                className="p-1.5 rounded-lg border border-[#ececf1] text-red-600 hover:bg-red-50 transition cursor-pointer"
                                title="Delete Test"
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
