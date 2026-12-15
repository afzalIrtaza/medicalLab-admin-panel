"use client";

import {
  FaTrashCan,
} from "react-icons/fa6";
import { useAdmin } from "../_lib/admin-context";

export default function DeleteDialog() {
  const {
    confirmDelete,
    deleteDialog,
    setDeleteDialog,
  } = useAdmin();

  return (
    <>
      {deleteDialog.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white border border-[#ececf1] rounded-2xl w-full max-w-md p-6 shadow-xl">
            <div className="h-12 w-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mb-3">
              <FaTrashCan className="h-5 w-5" />
            </div>

            <h3 className="text-lg font-semibold text-[#18181b] mb-1">
              Confirm {deleteDialog.type === "test" ? "Test" : deleteDialog.type === "user" ? "User" : deleteDialog.type === "post" ? "Post" : "FAQ"} Deletion
            </h3>
            <p className="text-xs text-[#71717a] mb-5 leading-relaxed">
              Are you sure you want to permanently delete <strong>{deleteDialog.name}</strong>?
              This action cannot be undone.
            </p>

            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() =>
                  setDeleteDialog({ isOpen: false, type: "test", id: "", name: "" })
                }
                className="rounded-full px-4 py-2 text-xs font-semibold text-[#71717a] hover:bg-[#eef3fb] border border-[#ececf1] transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="rounded-full bg-[#18181b] hover:bg-[#3f3f46] px-5 py-2 text-xs font-bold text-white transition shadow-sm cursor-pointer"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
