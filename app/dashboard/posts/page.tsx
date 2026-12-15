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

export default function PostsPage() {
  const {
    fetchPosts,
    goTo,
    loadingPosts,
    openCreatePostModal,
    openEditPostModal,
    posts,
    setDeleteDialog,
    setImportTargetType,
  } = useAdmin();

  const [postSearch, setPostSearch] = useState("");
  const [postTypeFilter, setPostTypeFilter] = useState("all");

  const filteredPosts = useMemo(() => {
    return posts.filter((p) => {
      const matchSearch =
        p.title?.toLowerCase().includes(postSearch.toLowerCase()) ||
        p.postId?.toLowerCase().includes(postSearch.toLowerCase()) ||
        p.by?.toLowerCase().includes(postSearch.toLowerCase());
      const matchType =
        postTypeFilter === "all" || p.type === postTypeFilter;
      return matchSearch && matchType;
    });
  }, [posts, postSearch, postTypeFilter]);

  return (
          <div className="space-y-6 animate-in fade-in duration-200">
            <PageHeader
              title="Posts"
              description="Manage research articles, blog posts, and news announcements displayed on the patient portal"
              actions={
                <>
                  <Button
                    variant="icon"
                    onClick={fetchPosts}
                    disabled={loadingPosts}
                    title="Reload posts"
                    aria-label="Reload posts"
                    icon={<FaRotate className={`h-3.5 w-3.5 ${loadingPosts ? "animate-spin text-[#1b4a9c]" : ""}`} />}
                  />
                  <Button
                    onClick={() => {
                      setImportTargetType("posts");
                      goTo("import");
                    }}
                    title="Import research & blog posts from Excel or CSV file"
                    icon={<FaFileImport className="h-3.5 w-3.5" />}
                  >
                    Import CSV / Excel
                  </Button>
                  <Button variant="primary" onClick={openCreatePostModal} icon={<FaPlus className="h-3 w-3" />}>
                    Add new post
                  </Button>
                </>
              }
            />

            <SearchBar
              value={postSearch}
              onChange={setPostSearch}
              placeholder="Search post by title, author, or ID…"
              filters={[
                {
                  label: "Type",
                  value: postTypeFilter,
                  onChange: setPostTypeFilter,
                  options: [{ value: "all", label: "All types" }, ...[
                  { value: "Research", label: "Research", dot: "bg-[#e0232f]" },
                  { value: "Blog", label: "Blog", dot: "bg-[#1b4a9c]" },
                  { value: "News", label: "News", dot: "bg-[#18181b]" },
                ]],
                },
              ]}
            />

            <div className="rounded-2xl border border-[#ececf1] bg-white overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#ececf1] bg-[#f7f7f9] text-[11px] uppercase tracking-wider text-[#71717a]">
                      <th className="py-3 px-4 font-semibold">Post ID</th>
                      <th className="py-3 px-4 font-semibold">Title</th>
                      <th className="py-3 px-4 font-semibold">Type</th>
                      <th className="py-3 px-4 font-semibold">Author</th>
                      <th className="py-3 px-4 font-semibold">Date</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ececf1] text-xs">
                    {filteredPosts.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-[#71717a]">
                          {loadingPosts ? "Loading posts..." : "No posts matched your criteria."}
                        </td>
                      </tr>
                    ) : (
                      filteredPosts.map((p) => (
                        <tr key={p.postId || p._id} className="hover:bg-[#f7f7f9] transition">
                          <td className="py-3.5 px-4 font-mono font-semibold text-[#1b4a9c]">
                            {p.postId}
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-[#171717]">
                            <div>{p.title}</div>
                            <div className="text-[11px] text-[#71717a] font-normal line-clamp-1 max-w-sm">
                              {p.sum}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <StatusDot color={p.type === "Research" ? "bg-[#e0232f]" : p.type === "News" ? "bg-[#18181b]" : "bg-[#1b4a9c]"}>{p.type}</StatusDot>
                          </td>
                          <td className="py-3.5 px-4 text-[#71717a]">{p.by}</td>
                          <td className="py-3.5 px-4 text-[#71717a]">{p.date}</td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => openEditPostModal(p)}
                                className="p-1.5 rounded-lg border border-[#ececf1] text-[#1b4a9c] hover:bg-[#eef3fb] transition cursor-pointer"
                                title="Edit Post"
                              >
                                <FaPenToSquare className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() =>
                                  setDeleteDialog({
                                    isOpen: true,
                                    type: "post",
                                    id: p.postId,
                                    name: p.title,
                                  })
                                }
                                className="p-1.5 rounded-lg border border-[#ececf1] text-red-600 hover:bg-red-50 transition cursor-pointer"
                                title="Delete Post"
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
