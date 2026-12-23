"use client";

import { AlertTriangle, X } from "lucide-react";

interface DeleteConfirmModalProps {
  open: boolean;
  title?: string;
  message: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DeleteConfirmModal({
  open,
  title = "Confirm Deletion",
  message,
  loading = false,
  onConfirm,
  onCancel,
}: DeleteConfirmModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[1px] animate-fade"
        onClick={loading ? undefined : onCancel}
      />
      <div className="relative z-10 w-full max-w-md bg-white border border-[#030B18]/15 p-6 sm:p-7 space-y-5 shadow-2xl animate-modal">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-[#FE0032] shrink-0" />
            <h2 className="font-serif text-xl font-normal text-[#030B18]">{title}</h2>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="p-1 text-[#313E60] hover:text-[#030B18] disabled:opacity-40"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs leading-relaxed text-[#313E60]">{message}</p>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="border border-[#030B18]/25 px-4 py-2 text-xs uppercase tracking-[0.16em] text-[#030B18] hover:border-[#030B18] disabled:opacity-40 transition"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="bg-[#FE0032] text-white px-5 py-2 text-xs uppercase tracking-[0.16em] hover:bg-[#FE0032]/90 disabled:opacity-50 transition"
          >
            {loading ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
