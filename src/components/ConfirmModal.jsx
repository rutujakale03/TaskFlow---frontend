import React from "react";
import { AlertTriangle } from "lucide-react";

export default function ConfirmModal({ isOpen, taskTitle, onConfirm, onCancel, loading }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-900/50 backdrop-blur-xs">
      <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-xl border border-cream-200">
        <div className="flex items-center gap-3 text-rose-600 mb-3">
          <div className="p-2.5 rounded-full bg-rose-50">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Delete Task?</h3>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          Are you sure you want to permanently delete{" "}
          <span className="font-semibold text-slate-900">"{taskTitle}"</span>?
          This action cannot be undone.
        </p>
        <div className="flex items-center justify-end gap-3 mt-6">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="px-4 py-2 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-50 rounded-xl transition-colors"
          >
            {loading ? "Deleting..." : "Delete Task"}
          </button>
        </div>
      </div>
    </div>
  );
}
