"use client";

import { useState, useRef, useMemo, ChangeEvent, DragEvent } from "react";
import * as XLSX from "xlsx";
import Dropdown from "./ui/Dropdown";
import {
  FaCloudArrowUp,
  FaFileExcel,
  FaFileCsv,
  FaCheck,
  FaTriangleExclamation,
  FaTrashCan,
  FaDownload,
  FaArrowLeft,
  FaRotate,
  FaFlask,
  FaNewspaper,
  FaPenToSquare,
} from "react-icons/fa6";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4090";

export interface DiagnosticTest {
  _id?: string;
  testId: string;
  name: string;
  cat: string;
  desc: string;
  price?: number;
  soon?: boolean;
}

export interface PostItem {
  _id?: string;
  postId: string;
  type: "Research" | "Blog" | "News";
  title: string;
  by: string;
  date: string;
  sum: string;
  body: string[];
  test: string | null;
}

interface ImportedTestRow {
  uid: string;
  testId: string;
  name: string;
  cat: string;
  price: string;
  desc: string;
  soon: boolean;
  status: "new" | "exists" | "invalid";
  statusMsg?: string;
}

interface ImportedPostRow {
  uid: string;
  postId: string;
  type: "Research" | "Blog" | "News";
  title: string;
  by: string;
  date: string;
  sum: string;
  body: string;
  test: string;
  status: "new" | "exists" | "invalid";
  statusMsg?: string;
}

interface DataImporterProps {
  token: string;
  initialType?: "tests" | "posts";
  existingTests: DiagnosticTest[];
  existingPosts: PostItem[];
  onRefreshData: () => void;
  onClose?: () => void;
  notify: (type: "success" | "error", text: string) => void;
}

export default function DataImporter({
  token,
  initialType = "tests",
  existingTests,
  existingPosts,
  onRefreshData,
  onClose,
  notify,
}: DataImporterProps) {
  const [targetType, setTargetType] = useState<"tests" | "posts">(initialType);
  const [, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [, setParseLoading] = useState(false);

  // Parsed row states
  const [testRows, setTestRows] = useState<ImportedTestRow[]>([]);
  const [postRows, setPostRows] = useState<ImportedPostRow[]>([]);

  // Execution flow states
  const [viewStep, setViewStep] = useState<"upload" | "review" | "oneByOne" | "complete">("upload");
  const [oneByOneIndex, setOneByOneIndex] = useState(0);
  const [oneByOnePermission, setOneByOnePermission] = useState(false);
  const [submittingCurrent, setSubmittingCurrent] = useState(false);

  // Batch import states
  const [showBatchConfirm, setShowBatchConfirm] = useState(false);
  const [overwriteExistingBatch, setOverwriteExistingBatch] = useState(false);
  const [isImportingBatch, setIsImportingBatch] = useState(false);
  const [batchProgress, setBatchProgress] = useState({ current: 0, total: 0 });
  const [importSummary, setImportSummary] = useState<{
    success: number;
    updated: number;
    skipped: number;
    failed: number;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Existing IDs sets
  const existingTestIds = useMemo(
    () => new Set(existingTests.map((t) => t.testId.trim().toLowerCase())),
    [existingTests]
  );
  const existingPostIds = useMemo(
    () => new Set(existingPosts.map((p) => p.postId.trim().toLowerCase())),
    [existingPosts]
  );

  const getNextTestIdSuffix = (): number => {
    let max = 0;
    existingTests.forEach((t) => {
      const match = t.testId.match(/(\d+)$/);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > max) max = num;
      }
    });
    return max + 1;
  };

  const getNextPostIdSuffix = (): number => {
    let max = 0;
    existingPosts.forEach((p) => {
      const match = p.postId.match(/(\d+)$/);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > max) max = num;
      }
    });
    return max + 1;
  };

  const slugify = (text: string) => {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");
  };

  // Download sample template for Excel or CSV
  const handleDownloadTemplate = (format: "xlsx" | "csv") => {
    try {
      let sampleData: Record<string, any>[] = [];
      if (targetType === "tests") {
        sampleData = [
          {
            testId: "cbc-full-blood",
            name: "Complete Blood Count (CBC)",
            category: "Routine Hematology",
            price: 850,
            description: "Automated analysis of red blood cells, white blood cells, and platelets.",
            comingSoon: false,
          },
          {
            testId: "hba1c-glycated",
            name: "Glycated Hemoglobin (HbA1c)",
            category: "Diabetes & Endocrinology",
            price: 1400,
            description: "Three-month average blood glucose level evaluation.",
            comingSoon: false,
          },
        ];
      } else {
        sampleData = [
          {
            postId: "pcr-diagnostic-advances",
            type: "Research",
            title: "Advances in Multiplex PCR for Rapid Viral Detection",
            author: "Dr. Sarah Khan, Diagnostic Hub",
            date: new Date().toISOString().split("T")[0],
            summary: "How modern PCR pipelines detect multiple viral targets with high precision.",
            body: "<p>Multiplex polymerase chain reaction enables clinicians to identify coinfections within a single test run.</p>",
            relatedTestId: "hcv-rna",
          },
        ];
      }

      const worksheet = XLSX.utils.json_to_sheet(sampleData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        targetType === "tests" ? "Tests_Template" : "Posts_Template"
      );

      const fileName = `${targetType}_import_template.${format}`;
      if (format === "csv") {
        XLSX.writeFile(workbook, fileName, { bookType: "csv" });
      } else {
        XLSX.writeFile(workbook, fileName, { bookType: "xlsx" });
      }
      notify("success", `Template downloaded as ${fileName}`);
    } catch (err: any) {
      notify("error", "Failed to generate template: " + (err.message || err));
    }
  };

  // Parse uploaded file
  const processFile = async (selectedFile: File) => {
    setParseLoading(true);
    setFile(selectedFile);

    try {
      const data = await selectedFile.arrayBuffer();
      const workbook = XLSX.read(data, { type: "array" });
      const firstSheetName = workbook.SheetNames[0];
      if (!firstSheetName) {
        throw new Error("The file has no sheets or is empty.");
      }

      const worksheet = workbook.Sheets[firstSheetName];
      const rawJson = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet, { defval: "" });

      if (rawJson.length === 0) {
        throw new Error("No data rows found in the uploaded file.");
      }

      if (targetType === "tests") {
        let nextSuffix = getNextTestIdSuffix();
        const rows: ImportedTestRow[] = rawJson.map((row, index) => {
          const rawId = (row["testId"] || row["id"] || row["Test ID"] || row["TestId"] || "").toString().trim();
          const name = (row["name"] || row["Test Name"] || row["Name"] || row["title"] || "").toString().trim();
          const cat = (row["cat"] || row["category"] || row["Category"] || "General Diagnostic").toString().trim();
          const price = (row["price"] || row["Price"] || row["cost"] || "").toString().trim();
          const desc = (row["desc"] || row["description"] || row["Description"] || "").toString().trim();
          const soonRaw = row["soon"] || row["comingSoon"] || row["Coming Soon"] || false;
          const soon = soonRaw === true || soonRaw === "true" || soonRaw === 1 || soonRaw === "1";

          let finalId = rawId;
          if (!finalId) {
            finalId = name ? `t-${slugify(name)}` : `t${nextSuffix++}`;
          }

          let status: "new" | "exists" | "invalid" = "new";
          let statusMsg = "Ready to create";

          if (!name || !desc) {
            status = "invalid";
            statusMsg = "Name and Description are required";
          } else if (existingTestIds.has(finalId.toLowerCase())) {
            status = "exists";
            statusMsg = "Test ID already exists in database (Will update with permission)";
          }

          return {
            uid: `row-${index}-${Date.now()}`,
            testId: finalId,
            name,
            cat,
            price,
            desc,
            soon,
            status,
            statusMsg,
          };
        });

        setTestRows(rows);
      } else {
        let nextSuffix = getNextPostIdSuffix();
        const rows: ImportedPostRow[] = rawJson.map((row, index) => {
          const rawId = (row["postId"] || row["id"] || row["Post ID"] || row["PostId"] || "").toString().trim();
          const rawType = (row["type"] || row["Type"] || "Blog").toString().trim();
          const type: "Research" | "Blog" | "News" =
            rawType === "Research" || rawType === "News" ? rawType : "Blog";
          const title = (row["title"] || row["Title"] || row["name"] || "").toString().trim();
          const by = (row["by"] || row["author"] || row["Author"] || "Diagnostic Hub").toString().trim();
          const date = (row["date"] || row["Date"] || new Date().toISOString().split("T")[0]).toString().trim();
          const sum = (row["sum"] || row["summary"] || row["Summary"] || "").toString().trim();
          const body = (row["body"] || row["content"] || row["Content"] || "").toString().trim();
          const test = (row["test"] || row["relatedTestId"] || row["Test ID"] || "").toString().trim();

          let finalId = rawId;
          if (!finalId) {
            finalId = title ? `p-${slugify(title)}` : `p${nextSuffix++}`;
          }

          let status: "new" | "exists" | "invalid" = "new";
          let statusMsg = "Ready to create";

          if (!title || !by) {
            status = "invalid";
            statusMsg = "Title and Author are required";
          } else if (existingPostIds.has(finalId.toLowerCase())) {
            status = "exists";
            statusMsg = "Post ID already exists in database (Will update with permission)";
          }

          return {
            uid: `row-${index}-${Date.now()}`,
            postId: finalId,
            type,
            title,
            by,
            date,
            sum,
            body,
            test,
            status,
            statusMsg,
          };
        });

        setPostRows(rows);
      }

      setViewStep("review");
      notify("success", `Parsed ${rawJson.length} items from ${selectedFile.name}`);
    } catch (err: any) {
      notify("error", err.message || "Failed to parse the file.");
    } finally {
      setParseLoading(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  // Save single test
  const saveTestItem = async (row: ImportedTestRow, grantPermission: boolean = false) => {
    const isExisting = existingTestIds.has(row.testId.toLowerCase());
    if (isExisting && !grantPermission) {
      throw new Error(`Test '${row.testId}' already exists. Permission required to update.`);
    }

    if (isExisting) {
      const res = await fetch(`${BACKEND_URL}/api/tests/${row.testId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: row.name.trim(),
          cat: row.cat.trim(),
          desc: row.desc.trim(),
          price: row.price ? Number(row.price) : undefined,
          soon: Boolean(row.soon),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "Failed to update test.");
      return "updated";
    } else {
      const res = await fetch(`${BACKEND_URL}/api/tests`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          testId: row.testId.trim(),
          name: row.name.trim(),
          cat: row.cat.trim(),
          desc: row.desc.trim(),
          price: row.price ? Number(row.price) : undefined,
          soon: Boolean(row.soon),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "Failed to create test.");
      return "created";
    }
  };

  // Save single post
  const savePostItem = async (row: ImportedPostRow, grantPermission: boolean = false) => {
    const isExisting = existingPostIds.has(row.postId.toLowerCase());
    if (isExisting && !grantPermission) {
      throw new Error(`Post '${row.postId}' already exists. Permission required to update.`);
    }

    const bodyArray = row.body.trim() ? [row.body.trim()] : [];

    if (isExisting) {
      const res = await fetch(`${BACKEND_URL}/api/posts/${row.postId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          type: row.type,
          title: row.title.trim(),
          by: row.by.trim(),
          date: row.date.trim(),
          sum: row.sum.trim(),
          body: bodyArray,
          test: row.test.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "Failed to update post.");
      return "updated";
    } else {
      const res = await fetch(`${BACKEND_URL}/api/posts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          postId: row.postId.trim(),
          type: row.type,
          title: row.title.trim(),
          by: row.by.trim(),
          date: row.date.trim(),
          sum: row.sum.trim(),
          body: bodyArray,
          test: row.test.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "Failed to create post.");
      return "created";
    }
  };

  // Handle one-by-one save & proceed
  const handleSaveOneByOne = async () => {
    setSubmittingCurrent(true);
    try {
      if (targetType === "tests") {
        const current = testRows[oneByOneIndex];
        const isExisting = existingTestIds.has(current.testId.toLowerCase());
        await saveTestItem(current, isExisting ? oneByOnePermission : true);
        notify("success", `Saved test "${current.name}" successfully.`);
      } else {
        const current = postRows[oneByOneIndex];
        const isExisting = existingPostIds.has(current.postId.toLowerCase());
        await savePostItem(current, isExisting ? oneByOnePermission : true);
        notify("success", `Saved post "${current.title}" successfully.`);
      }

      setOneByOnePermission(false);
      const totalCount = targetType === "tests" ? testRows.length : postRows.length;
      if (oneByOneIndex + 1 < totalCount) {
        setOneByOneIndex((prev) => prev + 1);
      } else {
        notify("success", "Completed reviewing and importing all items!");
        onRefreshData();
        setViewStep("complete");
      }
    } catch (err: any) {
      notify("error", err.message || "Failed to save item.");
    } finally {
      setSubmittingCurrent(false);
    }
  };

  // Handle batch import
  const handleBatchImport = async () => {
    setShowBatchConfirm(false);
    setIsImportingBatch(true);

    let success = 0;
    let updated = 0;
    let skipped = 0;
    let failed = 0;

    const total = targetType === "tests" ? testRows.length : postRows.length;
    setBatchProgress({ current: 0, total });

    if (targetType === "tests") {
      for (let i = 0; i < testRows.length; i++) {
        const row = testRows[i];
        setBatchProgress({ current: i + 1, total });

        if (row.status === "invalid") {
          failed++;
          continue;
        }

        const isExisting = existingTestIds.has(row.testId.toLowerCase());
        if (isExisting && !overwriteExistingBatch) {
          skipped++;
          continue;
        }

        try {
          const res = await saveTestItem(row, overwriteExistingBatch);
          if (res === "created") success++;
          if (res === "updated") updated++;
        } catch {
          failed++;
        }
      }
    } else {
      for (let i = 0; i < postRows.length; i++) {
        const row = postRows[i];
        setBatchProgress({ current: i + 1, total });

        if (row.status === "invalid") {
          failed++;
          continue;
        }

        const isExisting = existingPostIds.has(row.postId.toLowerCase());
        if (isExisting && !overwriteExistingBatch) {
          skipped++;
          continue;
        }

        try {
          const res = await savePostItem(row, overwriteExistingBatch);
          if (res === "created") success++;
          if (res === "updated") updated++;
        } catch {
          failed++;
        }
      }
    }

    setIsImportingBatch(false);
    setImportSummary({ success, updated, skipped, failed });
    onRefreshData();
    setViewStep("complete");
    notify(
      "success",
      `Batch import completed: ${success} created, ${updated} updated, ${skipped} skipped, ${failed} failed.`
    );
  };

  return (
    <div className="w-full space-y-6">
      {/* Header & Target Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#ececf1] p-6 rounded-2xl shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#18181b]/10 text-[#18181b]">
              <FaCloudArrowUp className="h-4 w-4" />
            </span>
            <h2 className="text-xl font-semibold text-[#18181b]">
              Data Import Center (CSV &amp; Excel)
            </h2>
          </div>
          <p className="text-xs text-[#71717a]">
            Bulk import new diagnostic tests and research/blog posts from <strong>.xlsx</strong> or <strong>.csv</strong> files.
          </p>
        </div>

        {/* Target Selector */}
        <div className="flex items-center gap-2 bg-[#eef3fb] p-1.5 rounded-xl border border-[#ececf1]">
          <button
            type="button"
            onClick={() => {
              setTargetType("tests");
              setViewStep("upload");
              setFile(null);
            }}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
              targetType === "tests"
                ? "bg-[#18181b] text-white shadow-xs"
                : "text-[#71717a] hover:text-[#18181b]"
            }`}
          >
            <FaFlask className="h-3.5 w-3.5" />
            <span>Tests ({existingTests.length} currently)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTargetType("posts");
              setViewStep("upload");
              setFile(null);
            }}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
              targetType === "posts"
                ? "bg-[#18181b] text-white shadow-xs"
                : "text-[#71717a] hover:text-[#18181b]"
            }`}
          >
            <FaNewspaper className="h-3.5 w-3.5" />
            <span>Posts ({existingPosts.length} currently)</span>
          </button>
        </div>
      </div>

      {/* STEP 1: UPLOAD & DRAG/DROP */}
      {viewStep === "upload" && (
        <div className="bg-white border border-[#ececf1] rounded-2xl p-6 sm:p-10 shadow-xs space-y-6">
          <div className="text-center max-w-xl mx-auto mb-4">
            <h3 className="text-lg font-bold text-[#18181b]">
              Upload {targetType === "tests" ? "Diagnostic Tests" : "Research & Blog Posts"} File
            </h3>
            <p className="text-xs text-[#71717a] mt-1">
              Select or drag an Excel (.xlsx, .xls) or CSV file. The system will inspect existing IDs to ensure no collisions.
            </p>
          </div>

          {/* Drag & Drop Zone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition flex flex-col items-center justify-center gap-3 ${
              isDragging
                ? "border-[#18181b] bg-[#eef3fb]"
                : "border-[#d6dbe4] hover:border-[#1b4a9c] bg-[#f7f7f9]/60 hover:bg-[#eef3fb]/50"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="h-16 w-16 rounded-2xl bg-white shadow-xs border border-[#ececf1] flex items-center justify-center text-[#18181b]">
              <FaCloudArrowUp className="h-8 w-8 text-[#18181b]" />
            </div>

            <div>
              <p className="text-sm font-bold text-[#18181b]">
                Click to browse or drag &amp; drop file here
              </p>
              <p className="text-xs text-[#71717a] mt-0.5">
                Supports Microsoft Excel (<strong>.xlsx</strong>, <strong>.xls</strong>) and <strong>.csv</strong> files
              </p>
            </div>

            <button
              type="button"
              className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#18181b] hover:bg-[#3f3f46] px-5 py-2 text-xs font-bold text-white transition shadow-xs cursor-pointer"
            >
              Choose File
            </button>
          </div>

          {/* Sample Templates Download Card */}
          <div className="rounded-xl border border-[#ececf1] bg-[#f7f7f9] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-[#ececf1] text-[#18181b]">
                <FaDownload className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#18181b]">
                  Need a template to get started?
                </p>
                <p className="text-[11px] text-[#71717a]">
                  Download sample templates with all supported headers pre-configured for {targetType}.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleDownloadTemplate("xlsx")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#ececf1] bg-white px-3.5 py-1.5 text-xs font-bold text-[#16a34a] hover:bg-emerald-50 transition shadow-xs cursor-pointer"
              >
                <FaFileExcel className="h-3.5 w-3.5" />
                <span>Excel (.xlsx)</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownloadTemplate("csv")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#ececf1] bg-white px-3.5 py-1.5 text-xs font-bold text-[#18181b] hover:bg-blue-50 transition shadow-xs cursor-pointer"
              >
                <FaFileCsv className="h-3.5 w-3.5" />
                <span>CSV (.csv)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: REVIEW & EDIT TABLE */}
      {viewStep === "review" && (
        <div className="bg-white border border-[#ececf1] rounded-2xl p-6 shadow-xs space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#ececf1]">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#18181b]">
                  Review &amp; Edit Before Importing
                </span>
                <span className="text-xs text-[#71717a]">
                  {targetType === "tests" ? testRows.length : postRows.length} items parsed
                </span>
              </div>
              <p className="text-xs text-[#71717a] mt-0.5">
                You can edit any cell directly in the table below. Once satisfied, import all or proceed one by one.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setViewStep("upload")}
                className="rounded-full border border-[#ececf1] px-4 py-2 text-xs font-semibold text-[#71717a] hover:bg-[#eef3fb] transition cursor-pointer"
              >
                Upload Different File
              </button>

              <button
                type="button"
                onClick={() => {
                  setOneByOneIndex(0);
                  setOneByOnePermission(false);
                  setViewStep("oneByOne");
                }}
                className="rounded-full border border-[#18181b] bg-[#eef3fb] text-[#18181b] hover:bg-[#18181b] hover:text-white px-5 py-2 text-xs font-bold transition shadow-xs cursor-pointer flex items-center gap-2"
              >
                <FaPenToSquare className="h-3.5 w-3.5" />
                <span>Proceed One by One</span>
              </button>

              <button
                type="button"
                onClick={() => setShowBatchConfirm(true)}
                className="rounded-full bg-[#18181b] hover:bg-[#3f3f46] px-6 py-2 text-xs font-bold text-white transition shadow-xs cursor-pointer flex items-center gap-2"
              >
                <FaCheck className="h-3.5 w-3.5" />
                <span>Import All ({targetType === "tests" ? testRows.length : postRows.length})</span>
              </button>
            </div>
          </div>

          {/* TABLE FOR TESTS */}
          {targetType === "tests" && (
            <div className="overflow-x-auto rounded-xl border border-[#ececf1]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#f7f7f9] text-[#71717a] border-b border-[#ececf1]">
                  <tr>
                    <th className="py-3 px-3 font-semibold">Status</th>
                    <th className="py-3 px-3 font-semibold">Test ID (slug)</th>
                    <th className="py-3 px-3 font-semibold">Test Name</th>
                    <th className="py-3 px-3 font-semibold">Category</th>
                    <th className="py-3 px-3 font-semibold">Price (PKR)</th>
                    <th className="py-3 px-3 font-semibold">Description</th>
                    <th className="py-3 px-3 font-semibold text-center">Soon?</th>
                    <th className="py-3 px-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ececf1]">
                  {testRows.map((row, idx) => (
                    <tr key={row.uid} className="hover:bg-[#fbfcfd]">
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        {row.status === "new" ? (
                          <span className="inline-flex items-center gap-2 text-[12px] text-[#52525b]">
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" /> New
                          </span>
                        ) : row.status === "exists" ? (
                          <span className="inline-flex items-center gap-2 text-[12px] text-[#52525b]">
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" /> Exists
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-2 text-[12px] text-[#52525b]">
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#e0232f]" /> Invalid
                          </span>
                        )}
                      </td>

                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={row.testId}
                          onChange={(e) => {
                            const val = e.target.value.trim();
                            const exists = existingTestIds.has(val.toLowerCase());
                            setTestRows((prev) =>
                              prev.map((r, i) =>
                                i === idx
                                  ? {
                                      ...r,
                                      testId: val,
                                      status: !val ? "invalid" : exists ? "exists" : "new",
                                    }
                                  : r
                              )
                            );
                          }}
                          className="h-8 w-32 rounded-lg border border-[#ececf1] px-2 text-xs font-mono outline-none focus:border-[#1b4a9c]"
                        />
                      </td>

                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={row.name}
                          onChange={(e) => {
                            const val = e.target.value;
                            setTestRows((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, name: val } : r))
                            );
                          }}
                          className="h-8 w-48 rounded-lg border border-[#ececf1] px-2 text-xs font-medium outline-none focus:border-[#1b4a9c]"
                        />
                      </td>

                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={row.cat}
                          onChange={(e) => {
                            const val = e.target.value;
                            setTestRows((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, cat: val } : r))
                            );
                          }}
                          className="h-8 w-36 rounded-lg border border-[#ececf1] px-2 text-xs outline-none focus:border-[#1b4a9c]"
                        />
                      </td>

                      <td className="py-2.5 px-3">
                        <input
                          type="number"
                          value={row.price}
                          placeholder="Price"
                          onChange={(e) => {
                            const val = e.target.value;
                            setTestRows((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, price: val } : r))
                            );
                          }}
                          className="h-8 w-24 rounded-lg border border-[#ececf1] px-2 text-xs outline-none focus:border-[#1b4a9c]"
                        />
                      </td>

                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={row.desc}
                          onChange={(e) => {
                            const val = e.target.value;
                            setTestRows((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, desc: val } : r))
                            );
                          }}
                          className="h-8 w-60 rounded-lg border border-[#ececf1] px-2 text-xs outline-none focus:border-[#1b4a9c]"
                        />
                      </td>

                      <td className="py-2.5 px-3 text-center">
                        <input
                          type="checkbox"
                          checked={row.soon}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setTestRows((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, soon: checked } : r))
                            );
                          }}
                          className="rounded border-[#ececf1] text-[#18181b] focus:ring-0 cursor-pointer"
                        />
                      </td>

                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => setTestRows((prev) => prev.filter((_, i) => i !== idx))}
                          className="p-1.5 text-[#71717a] hover:text-red-600 rounded-md hover:bg-rose-50 transition cursor-pointer"
                          title="Remove row"
                        >
                          <FaTrashCan className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TABLE FOR POSTS */}
          {targetType === "posts" && (
            <div className="overflow-x-auto rounded-xl border border-[#ececf1]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#f7f7f9] text-[#71717a] border-b border-[#ececf1]">
                  <tr>
                    <th className="py-3 px-3 font-semibold">Status</th>
                    <th className="py-3 px-3 font-semibold">Post ID</th>
                    <th className="py-3 px-3 font-semibold">Type</th>
                    <th className="py-3 px-3 font-semibold">Title</th>
                    <th className="py-3 px-3 font-semibold">Author</th>
                    <th className="py-3 px-3 font-semibold">Date</th>
                    <th className="py-3 px-3 font-semibold">Summary</th>
                    <th className="py-3 px-3 font-semibold">Related Test</th>
                    <th className="py-3 px-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ececf1]">
                  {postRows.map((row, idx) => (
                    <tr key={row.uid} className="hover:bg-[#fbfcfd]">
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        {row.status === "new" ? (
                          <span className="inline-flex items-center gap-2 text-[12px] text-[#52525b]">
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" /> New
                          </span>
                        ) : row.status === "exists" ? (
                          <span className="inline-flex items-center gap-2 text-[12px] text-[#52525b]">
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" /> Exists
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-2 text-[12px] text-[#52525b]">
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#e0232f]" /> Invalid
                          </span>
                        )}
                      </td>

                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={row.postId}
                          onChange={(e) => {
                            const val = e.target.value.trim();
                            const exists = existingPostIds.has(val.toLowerCase());
                            setPostRows((prev) =>
                              prev.map((r, i) =>
                                i === idx
                                  ? {
                                      ...r,
                                      postId: val,
                                      status: !val ? "invalid" : exists ? "exists" : "new",
                                    }
                                  : r
                              )
                            );
                          }}
                          className="h-8 w-28 rounded-lg border border-[#ececf1] px-2 text-xs font-mono outline-none focus:border-[#1b4a9c]"
                        />
                      </td>

                      <td className="py-2.5 px-3">
                        <Dropdown
                          size="sm"
                          value={row.type}
                          onChange={(val) => {
                            setPostRows((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, type: val } : r))
                            );
                          }}
                          className="min-w-[120px]"
                          options={[
                            { value: "Research", label: "Research", dot: "bg-[#e0232f]" },
                            { value: "Blog", label: "Blog", dot: "bg-[#1b4a9c]" },
                            { value: "News", label: "News", dot: "bg-[#18181b]" },
                          ] as { value: "Research" | "Blog" | "News"; label: string; dot: string }[]}
                        />
                      </td>

                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={row.title}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPostRows((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, title: val } : r))
                            );
                          }}
                          className="h-8 w-48 rounded-lg border border-[#ececf1] px-2 text-xs font-medium outline-none focus:border-[#1b4a9c]"
                        />
                      </td>

                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={row.by}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPostRows((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, by: val } : r))
                            );
                          }}
                          className="h-8 w-32 rounded-lg border border-[#ececf1] px-2 text-xs outline-none focus:border-[#1b4a9c]"
                        />
                      </td>

                      <td className="py-2.5 px-3">
                        <input
                          type="date"
                          value={row.date}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPostRows((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, date: val } : r))
                            );
                          }}
                          className="h-8 rounded-lg border border-[#ececf1] px-2 text-xs outline-none focus:border-[#1b4a9c]"
                        />
                      </td>

                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={row.sum}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPostRows((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, sum: val } : r))
                            );
                          }}
                          className="h-8 w-44 rounded-lg border border-[#ececf1] px-2 text-xs outline-none focus:border-[#1b4a9c]"
                        />
                      </td>

                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={row.test}
                          placeholder="Optional"
                          onChange={(e) => {
                            const val = e.target.value;
                            setPostRows((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, test: val } : r))
                            );
                          }}
                          className="h-8 w-28 rounded-lg border border-[#ececf1] px-2 text-xs font-mono outline-none focus:border-[#1b4a9c]"
                        />
                      </td>

                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => setPostRows((prev) => prev.filter((_, i) => i !== idx))}
                          className="p-1.5 text-[#71717a] hover:text-red-600 rounded-md hover:bg-rose-50 transition cursor-pointer"
                        >
                          <FaTrashCan className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* STEP 3: ONE-BY-ONE REVIEW */}
      {viewStep === "oneByOne" && (
        <div className="bg-white border border-[#ececf1] rounded-2xl p-6 sm:p-8 shadow-xs max-w-3xl mx-auto space-y-6 animate-in zoom-in-95 duration-200">
          <div className="flex items-center justify-between pb-4 border-b border-[#ececf1]">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#18181b]">
                Step-by-Step Item Review
              </span>
              <h3 className="text-base font-semibold text-[#18181b] mt-0.5">
                Item {oneByOneIndex + 1} of{" "}
                {targetType === "tests" ? testRows.length : postRows.length}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => setViewStep("review")}
              className="text-xs font-bold text-[#71717a] hover:text-[#18181b] transition cursor-pointer"
            >
              &larr; Return to Table
            </button>
          </div>

          {/* ITEM FORM (TESTS) */}
          {targetType === "tests" && testRows[oneByOneIndex] && (
            <div className="space-y-4">
              {existingTestIds.has(testRows[oneByOneIndex].testId.toLowerCase()) && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-3">
                  <FaTriangleExclamation className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="space-y-2 text-xs">
                    <p className="font-bold">
                      Notice: Test with ID &apos;{testRows[oneByOneIndex].testId}&apos; already exists in the database.
                    </p>
                    <p className="text-amber-800">
                      Importing this item will update and overwrite the existing test details. Please confirm your permission below:
                    </p>
                    <label className="flex items-center gap-2 font-bold text-[#18181b] cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={oneByOnePermission}
                        onChange={(e) => setOneByOnePermission(e.target.checked)}
                        className="rounded border-[#d6dbe4] text-[#18181b] focus:ring-0 cursor-pointer"
                      />
                      <span>I grant permission to update this existing test</span>
                    </label>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#18181b] mb-1">Test ID</label>
                  <input
                    type="text"
                    value={testRows[oneByOneIndex].testId}
                    onChange={(e) => {
                      const val = e.target.value.trim();
                      setTestRows((prev) =>
                        prev.map((r, i) => (i === oneByOneIndex ? { ...r, testId: val } : r))
                      );
                    }}
                    className="h-10 w-full rounded-xl border border-[#ececf1] px-3 text-xs font-mono outline-none focus:border-[#1b4a9c]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#18181b] mb-1">Category</label>
                  <input
                    type="text"
                    value={testRows[oneByOneIndex].cat}
                    onChange={(e) => {
                      const val = e.target.value;
                      setTestRows((prev) =>
                        prev.map((r, i) => (i === oneByOneIndex ? { ...r, cat: val } : r))
                      );
                    }}
                    className="h-10 w-full rounded-xl border border-[#ececf1] px-3 text-xs outline-none focus:border-[#1b4a9c]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#18181b] mb-1">Test Name</label>
                <input
                  type="text"
                  value={testRows[oneByOneIndex].name}
                  onChange={(e) => {
                    const val = e.target.value;
                    setTestRows((prev) =>
                      prev.map((r, i) => (i === oneByOneIndex ? { ...r, name: val } : r))
                    );
                  }}
                  className="h-10 w-full rounded-xl border border-[#ececf1] px-3 text-xs outline-none focus:border-[#1b4a9c]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#18181b] mb-1">Price (PKR)</label>
                  <input
                    type="number"
                    value={testRows[oneByOneIndex].price}
                    onChange={(e) => {
                      const val = e.target.value;
                      setTestRows((prev) =>
                        prev.map((r, i) => (i === oneByOneIndex ? { ...r, price: val } : r))
                      );
                    }}
                    className="h-10 w-full rounded-xl border border-[#ececf1] px-3 text-xs outline-none focus:border-[#1b4a9c]"
                  />
                </div>
                <div className="flex items-center pt-6">
                  <label className="flex items-center gap-2 text-xs font-bold text-[#18181b] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={testRows[oneByOneIndex].soon}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setTestRows((prev) =>
                          prev.map((r, i) =>
                            i === oneByOneIndex ? { ...r, soon: checked } : r
                          )
                        );
                      }}
                      className="rounded border-[#ececf1] text-[#18181b] focus:ring-0 cursor-pointer"
                    />
                    <span>Mark as Coming Soon</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#18181b] mb-1">Description</label>
                <textarea
                  rows={4}
                  value={testRows[oneByOneIndex].desc}
                  onChange={(e) => {
                    const val = e.target.value;
                    setTestRows((prev) =>
                      prev.map((r, i) => (i === oneByOneIndex ? { ...r, desc: val } : r))
                    );
                  }}
                  className="w-full rounded-xl border border-[#ececf1] p-3 text-xs outline-none focus:border-[#1b4a9c] resize-none"
                />
              </div>
            </div>
          )}

          {/* ITEM FORM (POSTS) */}
          {targetType === "posts" && postRows[oneByOneIndex] && (
            <div className="space-y-4">
              {existingPostIds.has(postRows[oneByOneIndex].postId.toLowerCase()) && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-3">
                  <FaTriangleExclamation className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="space-y-2 text-xs">
                    <p className="font-bold">
                      Notice: Post with ID &apos;{postRows[oneByOneIndex].postId}&apos; already exists in the database.
                    </p>
                    <p className="text-amber-800">
                      Importing this item will update and overwrite the existing post details.
                    </p>
                    <label className="flex items-center gap-2 font-bold text-[#18181b] cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={oneByOnePermission}
                        onChange={(e) => setOneByOnePermission(e.target.checked)}
                        className="rounded border-[#d6dbe4] text-[#18181b] focus:ring-0 cursor-pointer"
                      />
                      <span>I grant permission to update this existing post</span>
                    </label>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#18181b] mb-1">Post ID</label>
                  <input
                    type="text"
                    value={postRows[oneByOneIndex].postId}
                    onChange={(e) => {
                      const val = e.target.value.trim();
                      setPostRows((prev) =>
                        prev.map((r, i) => (i === oneByOneIndex ? { ...r, postId: val } : r))
                      );
                    }}
                    className="h-10 w-full rounded-xl border border-[#ececf1] px-3 text-xs font-mono outline-none focus:border-[#1b4a9c]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#18181b] mb-1">Type</label>
                  <Dropdown
                    fullWidth
                    value={postRows[oneByOneIndex].type}
                    onChange={(val) => {
                      setPostRows((prev) =>
                        prev.map((r, i) =>
                          i === oneByOneIndex ? { ...r, type: val } : r
                        )
                      );
                    }}
                    options={[
                            { value: "Research", label: "Research", dot: "bg-[#e0232f]" },
                            { value: "Blog", label: "Blog", dot: "bg-[#1b4a9c]" },
                            { value: "News", label: "News", dot: "bg-[#18181b]" },
                          ] as { value: "Research" | "Blog" | "News"; label: string; dot: string }[]}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#18181b] mb-1">Title</label>
                <input
                  type="text"
                  value={postRows[oneByOneIndex].title}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPostRows((prev) =>
                      prev.map((r, i) => (i === oneByOneIndex ? { ...r, title: val } : r))
                    );
                  }}
                  className="h-10 w-full rounded-xl border border-[#ececf1] px-3 text-xs outline-none focus:border-[#1b4a9c]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#18181b] mb-1">Author</label>
                  <input
                    type="text"
                    value={postRows[oneByOneIndex].by}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPostRows((prev) =>
                        prev.map((r, i) => (i === oneByOneIndex ? { ...r, by: val } : r))
                      );
                    }}
                    className="h-10 w-full rounded-xl border border-[#ececf1] px-3 text-xs outline-none focus:border-[#1b4a9c]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#18181b] mb-1">Date</label>
                  <input
                    type="date"
                    value={postRows[oneByOneIndex].date}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPostRows((prev) =>
                        prev.map((r, i) => (i === oneByOneIndex ? { ...r, date: val } : r))
                      );
                    }}
                    className="h-10 w-full rounded-xl border border-[#ececf1] px-3 text-xs outline-none focus:border-[#1b4a9c]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#18181b] mb-1">Summary</label>
                <input
                  type="text"
                  value={postRows[oneByOneIndex].sum}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPostRows((prev) =>
                      prev.map((r, i) => (i === oneByOneIndex ? { ...r, sum: val } : r))
                    );
                  }}
                  className="h-10 w-full rounded-xl border border-[#ececf1] px-3 text-xs outline-none focus:border-[#1b4a9c]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#18181b] mb-1">Body Content (HTML)</label>
                <textarea
                  rows={4}
                  value={postRows[oneByOneIndex].body}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPostRows((prev) =>
                      prev.map((r, i) => (i === oneByOneIndex ? { ...r, body: val } : r))
                    );
                  }}
                  className="w-full rounded-xl border border-[#ececf1] p-3 text-xs outline-none focus:border-[#1b4a9c] resize-none font-mono"
                />
              </div>
            </div>
          )}

          {/* Navigation & Confirmation Buttons */}
          <div className="flex items-center justify-between pt-5 border-t border-[#ececf1]">
            <button
              type="button"
              disabled={oneByOneIndex === 0}
              onClick={() => {
                setOneByOnePermission(false);
                setOneByOneIndex((prev) => prev - 1);
              }}
              className="rounded-full border border-[#ececf1] px-4 py-2 text-xs font-semibold text-[#71717a] hover:bg-[#eef3fb] disabled:opacity-40 transition flex items-center gap-1.5 cursor-pointer"
            >
              <FaArrowLeft className="h-3 w-3" />
              <span>Previous</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const total = targetType === "tests" ? testRows.length : postRows.length;
                  if (oneByOneIndex + 1 < total) {
                    setOneByOnePermission(false);
                    setOneByOneIndex((prev) => prev + 1);
                  } else {
                    setViewStep("complete");
                  }
                }}
                className="rounded-full border border-[#ececf1] px-4 py-2 text-xs font-semibold text-[#71717a] hover:bg-[#eef3fb] transition cursor-pointer"
              >
                Skip this item
              </button>

              <button
                type="button"
                disabled={
                  submittingCurrent ||
                  (targetType === "tests" &&
                    existingTestIds.has(testRows[oneByOneIndex]?.testId.toLowerCase()) &&
                    !oneByOnePermission) ||
                  (targetType === "posts" &&
                    existingPostIds.has(postRows[oneByOneIndex]?.postId.toLowerCase()) &&
                    !oneByOnePermission)
                }
                onClick={handleSaveOneByOne}
                className="rounded-full bg-[#18181b] hover:bg-[#3f3f46] px-6 py-2 text-xs font-bold text-white transition disabled:opacity-50 shadow-xs cursor-pointer flex items-center gap-2"
              >
                {submittingCurrent ? (
                  <>
                    <FaRotate className="h-3 w-3 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <FaCheck className="h-3 w-3" />
                    <span>Save &amp; Proceed</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: IMPORT COMPLETED SUMMARY */}
      {viewStep === "complete" && (
        <div className="bg-white border border-[#ececf1] rounded-2xl p-8 sm:p-12 shadow-xs text-center max-w-lg mx-auto space-y-5 animate-in zoom-in-95 duration-200">
          <div className="h-16 w-16 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto">
            <FaCheck className="h-8 w-8" />
          </div>

          <div>
            <h3 className="text-xl font-semibold text-[#18181b]">
              Import Process Completed!
            </h3>
            <p className="text-xs text-[#71717a] mt-1">
              Your {targetType === "tests" ? "diagnostic tests" : "research articles"} have been processed and saved into the database.
            </p>
          </div>

          {importSummary && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
              <div className="p-3 bg-[#f7f7f9] rounded-xl border border-[#ececf1]">
                <p className="text-lg font-semibold text-emerald-600">{importSummary.success}</p>
                <p className="text-[10px] text-[#71717a] font-semibold">Created</p>
              </div>
              <div className="p-3 bg-[#f7f7f9] rounded-xl border border-[#ececf1]">
                <p className="text-lg font-semibold text-blue-600">{importSummary.updated}</p>
                <p className="text-[10px] text-[#71717a] font-semibold">Updated</p>
              </div>
              <div className="p-3 bg-[#f7f7f9] rounded-xl border border-[#ececf1]">
                <p className="text-lg font-semibold text-amber-600">{importSummary.skipped}</p>
                <p className="text-[10px] text-[#71717a] font-semibold">Skipped</p>
              </div>
              <div className="p-3 bg-[#f7f7f9] rounded-xl border border-[#ececf1]">
                <p className="text-lg font-semibold text-rose-600">{importSummary.failed}</p>
                <p className="text-[10px] text-[#71717a] font-semibold">Failed</p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-center gap-3 pt-3">
            <button
              type="button"
              onClick={() => {
                setViewStep("upload");
                setFile(null);
                setImportSummary(null);
              }}
              className="rounded-full border border-[#ececf1] px-5 py-2.5 text-xs font-bold text-[#71717a] hover:bg-[#eef3fb] transition cursor-pointer"
            >
              Import More Data
            </button>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-[#18181b] hover:bg-[#3f3f46] px-6 py-2.5 text-xs font-bold text-white transition shadow-xs cursor-pointer"
              >
                Go to Dashboard
              </button>
            )}
          </div>
        </div>
      )}

      {/* BATCH CONFIRMATION MODAL */}
      {showBatchConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white border border-[#ececf1] rounded-2xl w-full max-w-md p-6 shadow-2xl relative space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-blue-50 text-[#18181b] flex items-center justify-center">
                <FaCloudArrowUp className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-base font-semibold text-[#18181b]">
                  Confirm Batch Import
                </h4>
                <p className="text-xs text-[#71717a]">
                  Ready to process {targetType === "tests" ? testRows.length : postRows.length} items
                </p>
              </div>
            </div>

            <p className="text-xs text-[#2c3345] leading-relaxed">
              The system will import all valid rows into MongoDB. If any item shares an existing ID, you can choose whether to overwrite or skip it.
            </p>

            <div className="p-3.5 bg-[#f7f7f9] border border-[#ececf1] rounded-xl space-y-2">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={overwriteExistingBatch}
                  onChange={(e) => setOverwriteExistingBatch(e.target.checked)}
                  className="mt-0.5 rounded border-[#d6dbe4] text-[#18181b] focus:ring-0 cursor-pointer"
                />
                <span className="text-xs font-semibold text-[#171717]">
                  Grant permission to update &amp; overwrite items if an ID matches an existing record
                </span>
              </label>
              <p className="text-[11px] text-[#71717a] pl-6">
                If unchecked, existing items will be safely skipped.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#ececf1]">
              <button
                type="button"
                onClick={() => setShowBatchConfirm(false)}
                className="rounded-full px-4 py-2 text-xs font-semibold text-[#71717a] hover:bg-[#eef3fb] transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleBatchImport}
                className="rounded-full bg-[#18181b] hover:bg-[#3f3f46] px-6 py-2 text-xs font-bold text-white transition shadow-xs cursor-pointer"
              >
                Start Import
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BATCH IMPORT PROGRESS MODAL */}
      {isImportingBatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white border border-[#ececf1] rounded-2xl w-full max-w-sm p-6 shadow-2xl text-center space-y-4">
            <FaRotate className="h-8 w-8 text-[#18181b] animate-spin mx-auto" />
            <div>
              <h4 className="text-base font-semibold text-[#18181b]">
                Importing in Progress...
              </h4>
              <p className="text-xs text-[#71717a] mt-1">
                Saving item {batchProgress.current} of {batchProgress.total}
              </p>
            </div>

            <div className="w-full bg-[#eef3fb] h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-[#18181b] h-full transition-all duration-200"
                style={{
                  width: `${
                    batchProgress.total > 0
                      ? Math.round((batchProgress.current / batchProgress.total) * 100)
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
