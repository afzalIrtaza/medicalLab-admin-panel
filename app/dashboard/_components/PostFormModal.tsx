"use client";

import {
  FaNewspaper,
  FaXmark,
} from "react-icons/fa6";
import RichBodyEditor from "@/app/components/RichBodyEditor";
import { Dropdown } from "@/app/components/ui";
import { useAdmin } from "../_lib/admin-context";

export default function PostFormModal() {
  const {
    handleSavePost,
    isEditingPost,
    postFormData,
    setPostFormData,
    setShowPostModal,
    showPostModal,
    submittingPost,
  } = useAdmin();

  return (
    <>
      {showPostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white border border-[#ececf1] rounded-2xl w-full max-w-2xl p-6 sm:p-7 shadow-xl relative max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowPostModal(false)}
              className="absolute top-5 right-5 text-[#71717a] hover:text-[#18181b] cursor-pointer"
            >
              <FaXmark className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2.5 mb-5">
              <div className="h-10 w-10 rounded-xl bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center">
                <FaNewspaper className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-[#18181b]">
                  {isEditingPost ? "Edit Post" : "Add New Post"}
                </h3>
                <p className="text-xs text-[#71717a]">
                  Create research articles, blog posts, or news announcements
                </p>
              </div>
            </div>

            <form onSubmit={handleSavePost} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-black mb-1">
                    Post ID (slug) *
                  </label>
                  <input
                    type="text"
                    required
                    disabled={isEditingPost}
                    placeholder="e.g. p5"
                    value={postFormData.postId}
                    onChange={(e) =>
                      setPostFormData({ ...postFormData, postId: e.target.value })
                    }
                    className="h-11 w-full rounded-xl border border-[#ececf1] px-3.5 text-xs text-[#171717] outline-none focus:border-[#1b4a9c] font-mono disabled:bg-[#f7f7f9] disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-black mb-1">
                    Type *
                  </label>
                  <Dropdown
                    size="lg"
                    fullWidth
                    value={postFormData.type}
                    onChange={(v) => setPostFormData({ ...postFormData, type: v })}
                    options={[
                        { value: "Research", label: "Research", dot: "bg-[#e0232f]" },
                        { value: "Blog", label: "Blog", dot: "bg-[#1b4a9c]" },
                        { value: "News", label: "News", dot: "bg-[#18181b]" },
                      ] as { value: "Research" | "Blog" | "News"; label: string; dot: string }[]}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-black mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Post title..."
                  value={postFormData.title}
                  onChange={(e) =>
                    setPostFormData({ ...postFormData, title: e.target.value })
                  }
                  className="h-11 w-full rounded-xl border border-[#ececf1] px-3.5 text-xs text-[#171717] outline-none focus:border-[#1b4a9c]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-black mb-1">
                    Author *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. Ahmed, Lab Sciences"
                    value={postFormData.by}
                    onChange={(e) =>
                      setPostFormData({ ...postFormData, by: e.target.value })
                    }
                    className="h-11 w-full rounded-xl border border-[#ececf1] px-3.5 text-xs text-[#171717] outline-none focus:border-[#1b4a9c]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-black mb-1">
                    Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={postFormData.date}
                    onChange={(e) =>
                      setPostFormData({ ...postFormData, date: e.target.value })
                    }
                    className="h-11 w-full rounded-xl border border-[#ececf1] px-3.5 text-xs text-[#171717] outline-none focus:border-[#1b4a9c]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-black mb-1">
                  Summary *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Short summary shown on the card..."
                  value={postFormData.sum}
                  onChange={(e) =>
                    setPostFormData({ ...postFormData, sum: e.target.value })
                  }
                  className="h-11 w-full rounded-xl border border-[#ececf1] px-3.5 text-xs text-[#171717] outline-none focus:border-[#1b4a9c]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-sm font-semibold text-black">
                    Body Content
                  </label>
                  <span className="text-[11px] text-[#71717a]">
                    Rich formatting &amp; large screen supported
                  </span>
                </div>
                <RichBodyEditor
                  value={postFormData.body}
                  onChange={(html) =>
                    setPostFormData((prev) => ({ ...prev, body: html }))
                  }
                  postTitle={postFormData.title}
                  placeholder="Write article content... Format with headings, bold, italic, underline, bullet lists, or click 'Scale Up' for large screen."
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-black mb-1">
                  Related Test ID (optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. hcv-rna (leave empty if none)"
                  value={postFormData.test}
                  onChange={(e) =>
                    setPostFormData({ ...postFormData, test: e.target.value })
                  }
                  className="h-11 w-full rounded-xl border border-[#ececf1] px-3.5 text-xs text-[#171717] outline-none focus:border-[#1b4a9c] font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#ececf1]">
                <button
                  type="button"
                  onClick={() => setShowPostModal(false)}
                  className="rounded-full px-5 py-2.5 text-xs font-semibold text-[#71717a] hover:bg-[#eef3fb] border border-[#ececf1] transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingPost}
                  className="rounded-full bg-[#18181b] hover:bg-[#3f3f46] px-6 py-2.5 text-xs font-bold text-white transition disabled:opacity-60 shadow-sm cursor-pointer"
                >
                  {submittingPost
                    ? "Saving..."
                    : isEditingPost
                    ? "Save Changes"
                    : "Create Post"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
