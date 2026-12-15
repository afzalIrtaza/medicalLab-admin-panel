"use client";

import { useState, useRef, useEffect, useId } from "react";
import Dropdown from "./ui/Dropdown";
import {
  FaBold,
  FaItalic,
  FaUnderline,
  FaStrikethrough,
  FaHeading,
  FaListUl,
  FaListOl,
  FaAlignLeft,
  FaAlignCenter,
  FaAlignRight,
  FaQuoteLeft,
  FaRotateLeft,
  FaRotateRight,
  FaExpand,
  FaCompress,
  FaEye,
  FaPen,
  FaXmark,
  FaCheck,
  FaPalette,
} from "react-icons/fa6";

interface RichBodyEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  postTitle?: string;
}

const PRESET_COLORS = [
  { name: "Dark", value: "#171717" },
  { name: "Navy Blue", value: "#18181b" },
  { name: "Brand Red", value: "#18181b" },
  { name: "Gray", value: "#71717a" },
  { name: "Green", value: "#16a34a" },
  { name: "Amber", value: "#d97706" },
  { name: "Purple", value: "#7c3aed" },
  { name: "Sky Blue", value: "#0284c7" },
];

const FONT_SIZES = [
  { label: "Small (12px)", value: "1" },
  { label: "Normal (14px)", value: "2" },
  { label: "Medium (16px)", value: "3" },
  { label: "Large (18px)", value: "4" },
  { label: "X-Large (24px)", value: "5" },
  { label: "Huge (32px)", value: "6" },
];

export default function RichBodyEditor({
  value,
  onChange,
  placeholder = "Write the article body here...",
  postTitle,
}: RichBodyEditorProps) {
  const [isLargeScreen, setIsLargeScreen] = useState(false);
  const [activeTab, setActiveTab] = useState<"edit" | "split" | "preview">("edit");
  const [showColorPicker, setShowColorPicker] = useState(false);

  const inlineEditorRef = useRef<HTMLDivElement>(null);
  const largeEditorRef = useRef<HTMLDivElement>(null);

  // Close color picker when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (showColorPicker && target && !target.closest("[data-color-picker]")) {
        setShowColorPicker(false);
      }
    };

    if (showColorPicker) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [showColorPicker]);

  // Sync initial or changed value to contentEditable divs without resetting cursor if user is typing
  useEffect(() => {
    if (inlineEditorRef.current && inlineEditorRef.current.innerHTML !== value) {
      inlineEditorRef.current.innerHTML = value || "";
    }
    if (largeEditorRef.current && largeEditorRef.current.innerHTML !== value) {
      largeEditorRef.current.innerHTML = value || "";
    }
  }, [value, isLargeScreen]);

  // Execute standard formatting commands
  const execCmd = (command: string, arg?: string) => {
    // Determine active editor
    const activeRef = isLargeScreen ? largeEditorRef.current : inlineEditorRef.current;
    if (activeRef) {
      activeRef.focus();
    }
    document.execCommand(command, false, arg);
    const updatedHtml = activeRef ? activeRef.innerHTML : "";
    onChange(updatedHtml);
  };

  const handleInput = (ref: React.RefObject<HTMLDivElement | null>) => {
    if (ref.current) {
      onChange(ref.current.innerHTML);
    }
  };

  // Calculate word and character count
  const plainText = (value || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const wordCount = plainText ? plainText.split(" ").length : 0;
  const charCount = plainText.length;

  const renderToolbar = (isFull: boolean = false) => (
    <div className="flex flex-wrap items-center gap-1 p-2 bg-[#f7f7f9] border-b border-[#ececf1] text-[#2c3345]">
      {/* Headings */}
      <div className="flex items-center gap-1 pr-1.5 border-r border-[#ececf1]">
        <Dropdown
          size="sm"
          preserveSelection
          value=""
          placeholder="Heading"
          title="Format text as Heading or Paragraph"
          className="!h-7 min-w-[110px]"
          onChange={(tag) => execCmd("formatBlock", `<${tag}>`)}
          options={[
            { value: "p", label: "Normal text" },
            { value: "h1", label: "Heading 1" },
            { value: "h2", label: "Heading 2" },
            { value: "h3", label: "Heading 3" },
            { value: "h4", label: "Heading 4" },
          ]}
        />

        {/* Font Size */}
        <Dropdown
          size="sm"
          preserveSelection
          value=""
          placeholder="Font size"
          title="Change Font Size"
          className="!h-7 min-w-[110px]"
          onChange={(size) => execCmd("fontSize", size)}
          options={FONT_SIZES}
        />
      </div>

      {/* Basic Styles: Bold, Italic, Underline, Strikethrough */}
      <div className="flex items-center gap-0.5 px-1.5 border-r border-[#ececf1]">
        <button
          type="button"
          onClick={() => execCmd("bold")}
          title="Bold (Ctrl+B)"
          className="p-1.5 rounded-md hover:bg-white hover:text-[#18181b] hover:shadow-xs transition text-xs cursor-pointer"
        >
          <FaBold className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => execCmd("italic")}
          title="Italic (Ctrl+I)"
          className="p-1.5 rounded-md hover:bg-white hover:text-[#18181b] hover:shadow-xs transition text-xs cursor-pointer"
        >
          <FaItalic className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => execCmd("underline")}
          title="Underline (Ctrl+U)"
          className="p-1.5 rounded-md hover:bg-white hover:text-[#18181b] hover:shadow-xs transition text-xs cursor-pointer"
        >
          <FaUnderline className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => execCmd("strikeThrough")}
          title="Strikethrough"
          className="p-1.5 rounded-md hover:bg-white hover:text-[#18181b] hover:shadow-xs transition text-xs cursor-pointer"
        >
          <FaStrikethrough className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Colors */}
      <div data-color-picker="true" className="relative flex items-center px-1.5 border-r border-[#ececf1]">
        <button
          type="button"
          onClick={() => setShowColorPicker(!showColorPicker)}
          title="Text Color"
          className="p-1.5 rounded-md hover:bg-white hover:text-[#18181b] hover:shadow-xs transition text-xs flex items-center gap-1 cursor-pointer"
        >
          <FaPalette className="h-3.5 w-3.5 text-red-600" />
          <span className="text-[11px] font-medium hidden sm:inline">Color</span>
        </button>

        {showColorPicker && (
          <div className="absolute top-full right-0 mt-1.5 z-40 bg-white border border-[#d6dbe4] rounded-xl p-2.5 shadow-xl w-52 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-[#ececf1]">
              <span className="text-[10px] font-bold text-[#71717a] uppercase tracking-wider">
                Choose Color
              </span>
              <button
                type="button"
                onClick={() => {
                  execCmd("foreColor", "#171717");
                  setShowColorPicker(false);
                }}
                className="text-[10px] font-semibold text-[#18181b] hover:underline cursor-pointer"
              >
                Reset
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => {
                    execCmd("foreColor", c.value);
                    setShowColorPicker(false);
                  }}
                  className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg hover:bg-[#eef3fb] text-left text-xs transition cursor-pointer"
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0 shadow-2xs"
                    style={{ backgroundColor: c.value }}
                  />
                  <span className="truncate text-[11px] font-medium text-[#2c3345]">{c.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Lists */}
      <div className="flex items-center gap-0.5 px-1.5 border-r border-[#ececf1]">
        <button
          type="button"
          onClick={() => execCmd("insertUnorderedList")}
          title="Bulleted List"
          className="p-1.5 rounded-md hover:bg-white hover:text-[#18181b] hover:shadow-xs transition text-xs cursor-pointer"
        >
          <FaListUl className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => execCmd("insertOrderedList")}
          title="Numbered List"
          className="p-1.5 rounded-md hover:bg-white hover:text-[#18181b] hover:shadow-xs transition text-xs cursor-pointer"
        >
          <FaListOl className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Alignment */}
      <div className="flex items-center gap-0.5 px-1.5 border-r border-[#ececf1]">
        <button
          type="button"
          onClick={() => execCmd("justifyLeft")}
          title="Align Left"
          className="p-1.5 rounded-md hover:bg-white hover:text-[#18181b] hover:shadow-xs transition text-xs cursor-pointer"
        >
          <FaAlignLeft className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => execCmd("justifyCenter")}
          title="Align Center"
          className="p-1.5 rounded-md hover:bg-white hover:text-[#18181b] hover:shadow-xs transition text-xs cursor-pointer"
        >
          <FaAlignCenter className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => execCmd("justifyRight")}
          title="Align Right"
          className="p-1.5 rounded-md hover:bg-white hover:text-[#18181b] hover:shadow-xs transition text-xs cursor-pointer"
        >
          <FaAlignRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Blockquote & Clear Formatting */}
      <div className="flex items-center gap-0.5 px-1.5">
        <button
          type="button"
          onClick={() => execCmd("formatBlock", "<blockquote>")}
          title="Quote Block"
          className="p-1.5 rounded-md hover:bg-white hover:text-[#18181b] hover:shadow-xs transition text-xs cursor-pointer"
        >
          <FaQuoteLeft className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => execCmd("removeFormat")}
          title="Clear Formatting"
          className="px-2 py-1 rounded-md text-[11px] font-semibold text-[#71717a] hover:bg-white hover:text-red-600 transition cursor-pointer"
        >
          Clear
        </button>
        <button
          type="button"
          onClick={() => execCmd("undo")}
          title="Undo"
          className="p-1.5 rounded-md hover:bg-white hover:text-[#18181b] hover:shadow-xs transition text-xs cursor-pointer"
        >
          <FaRotateLeft className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => execCmd("redo")}
          title="Redo"
          className="p-1.5 rounded-md hover:bg-white hover:text-[#18181b] hover:shadow-xs transition text-xs cursor-pointer"
        >
          <FaRotateRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Spacer */}
      <div className="flex-1" />
    </div>
  );

  return (
    <div className="w-full">
      {/* ================= INLINE COMPACT EDITOR ================= */}
      <div className="rounded-xl border border-[#ececf1] overflow-hidden focus-within:border-[#18181b] bg-white transition shadow-xs">
        {renderToolbar(false)}
        <div
          ref={inlineEditorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={() => handleInput(inlineEditorRef)}
          data-placeholder={placeholder}
          className="rich-editor-content p-3.5 min-h-[140px] max-h-[220px] overflow-y-auto text-xs sm:text-sm text-[#171717] outline-none leading-relaxed"
          style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}
        />
      </div>

      {/* Action Bar under the box with single Scale Up button */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-3 text-[#71717a] text-[11px]">
          <span>
            <strong>{wordCount}</strong> words
          </span>
          <span>•</span>
          <span>
            <strong>{charCount}</strong> characters
          </span>
          <span>•</span>
          <span className="hidden sm:inline">Format: Headings, Bullets, Bold, Italic</span>
        </div>

        <button
          type="button"
          onClick={() => setIsLargeScreen(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#18181b] hover:bg-[#3f3f46] px-4 py-1.5 text-xs font-bold text-white transition shadow-xs cursor-pointer"
        >
          <FaExpand className="h-3 w-3" />
          <span>Scale Up</span>
        </button>
      </div>

      {/* ================= LARGE SCREEN / SCALED-UP MODAL ================= */}
      {isLargeScreen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-5 bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white border border-[#ececf1] rounded-2xl w-full max-w-6xl h-[94vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3.5 bg-white border-b border-[#ececf1] shrink-0">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#18181b]/10 text-[#18181b]">
                  <FaPen className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[#18181b] flex items-center gap-2">
                    Large Screen Article Editor
                    <span className="text-xs font-normal text-[#71717a]">
                      Scaled Up
                    </span>
                  </h3>
                  <p className="text-[11px] text-[#71717a]">
                    {postTitle ? `Editing: "${postTitle}"` : "Writing full body content with rich formatting"}
                  </p>
                </div>
              </div>

              {/* View Switcher & Actions */}
              <div className="flex items-center gap-2">
                {/* Word counter */}
                <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-[#eef3fb] text-xs font-semibold text-[#71717a]">
                  <span>{wordCount} words</span>
                  <span>•</span>
                  <span>{charCount} chars</span>
                </div>

                {/* Tab switcher: Edit / Split / Preview */}
                <div className="flex items-center rounded-lg bg-[#eef3fb] p-1 border border-[#d6dbe4]">
                  <button
                    type="button"
                    onClick={() => setActiveTab("edit")}
                    className={`px-3 py-1 text-xs font-bold rounded-md transition cursor-pointer ${
                      activeTab === "edit"
                        ? "bg-[#18181b] text-white shadow-xs"
                        : "text-[#71717a] hover:text-[#18181b]"
                    }`}
                  >
                    Editor
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("split")}
                    className={`hidden sm:inline-block px-3 py-1 text-xs font-bold rounded-md transition cursor-pointer ${
                      activeTab === "split"
                        ? "bg-[#18181b] text-white shadow-xs"
                        : "text-[#71717a] hover:text-[#18181b]"
                    }`}
                  >
                    Split View
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("preview")}
                    className={`px-3 py-1 text-xs font-bold rounded-md transition cursor-pointer ${
                      activeTab === "preview"
                        ? "bg-[#18181b] text-white shadow-xs"
                        : "text-[#71717a] hover:text-[#18181b]"
                    }`}
                  >
                    Preview
                  </button>
                </div>

                {/* Done & Scale Down */}
                <button
                  type="button"
                  onClick={() => setIsLargeScreen(false)}
                  className="rounded-full bg-[#18181b] hover:bg-[#3f3f46] px-4 py-1.5 text-xs font-bold text-white transition flex items-center gap-1.5 shadow-xs cursor-pointer ml-2"
                >
                  <FaCheck className="h-3 w-3" />
                  <span>Done & Apply</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsLargeScreen(false)}
                  className="p-2 rounded-full hover:bg-[#eef3fb] text-[#71717a] hover:text-black transition cursor-pointer"
                  title="Close large screen editor"
                >
                  <FaXmark className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Toolbar in Large Screen */}
            {activeTab !== "preview" && (
              <div className="shrink-0">{renderToolbar(true)}</div>
            )}

            {/* Editor Workspace */}
            <div className="flex-1 overflow-hidden flex bg-[#fbfcfd]">
              {/* Left / Full: ContentEditable Editor */}
              {(activeTab === "edit" || activeTab === "split") && (
                <div
                  className={`flex flex-col h-full overflow-y-auto p-6 sm:p-10 ${
                    activeTab === "split" ? "w-1/2 border-r border-[#ececf1]" : "w-full max-w-4xl mx-auto"
                  }`}
                >
                  <div
                    ref={largeEditorRef}
                    contentEditable
                    suppressContentEditableWarning
                    onInput={() => handleInput(largeEditorRef)}
                    data-placeholder="Write your article content here with full freedom..."
                    className="rich-editor-content flex-1 min-h-[400px] outline-none text-[15px] sm:text-[16px] text-[#171717] leading-relaxed"
                    style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}
                  />
                </div>
              )}

              {/* Right / Full: Live Frontend Preview */}
              {(activeTab === "preview" || activeTab === "split") && (
                <div
                  className={`flex flex-col h-full overflow-y-auto p-6 sm:p-10 bg-white ${
                    activeTab === "split" ? "w-1/2" : "w-full max-w-4xl mx-auto"
                  }`}
                >
                  <div className="mb-4 pb-2 border-b border-[#ececf1] flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#18181b] flex items-center gap-1.5">
                      <FaEye className="h-3.5 w-3.5" /> Frontend Live Appearance
                    </span>
                    <span className="text-[11px] text-[#71717a]">
                      Exactly how readers will see it
                    </span>
                  </div>

                  {value ? (
                    <div
                      className="rich-body-content text-[#2c3345] leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: value }}
                    />
                  ) : (
                    <p className="text-sm text-[#71717a] italic">
                      Nothing written yet. Type on the editor to preview live formatting.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Footer with helper tips */}
            <div className="px-5 py-2.5 bg-white border-t border-[#ececf1] flex flex-wrap items-center justify-between text-xs text-[#71717a] shrink-0">
              <div className="flex items-center gap-4">
                <span>💡 <strong>Tip:</strong> Press <strong>Enter</strong> for new paragraph, <strong>Shift+Enter</strong> for line break.</span>
                <span className="hidden md:inline">Select text to format with Headings, Bold, Colors, or Bullet Points.</span>
              </div>
              <button
                type="button"
                onClick={() => setIsLargeScreen(false)}
                className="font-bold text-[#18181b] hover:underline cursor-pointer"
              >
                &larr; Return to post form
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
