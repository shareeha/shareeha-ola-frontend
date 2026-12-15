"use client";
import { useEffect, useRef } from "react";
import { Pencil, X, AlertTriangle, Loader2 } from "lucide-react";
import type { Category } from "../types";

interface EditModalProps {
  editCat: Category;
  editName: string;
  editError: string;
  editLoading: boolean;
  onNameChange: (v: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

export default function EditModal({
  editCat,
  editName,
  editError,
  editLoading,
  onNameChange,
  onSubmit,
  onClose,
}: EditModalProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !editLoading) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [editLoading, onClose]);

  const hasChanged = editName.trim() !== editCat.name;

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 transition-all animate-in fade-in duration-150"
      dir="rtl"
      onClick={(e) => {
        if (e.target === e.currentTarget && !editLoading) onClose();
      }}
    >
      <div className="bg-white rounded-2xl p-5 sm:p-6 w-full max-w-md shadow-2xl border border-gray-100 relative animate-in zoom-in-95 duration-150">
        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={editLoading}
          className="absolute top-4 left-4 text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50"
          title="إغلاق"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Pencil className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">تعديل اسم التصنيف</h2>
            <p className="text-xs text-gray-500">
              الاسم الحالي: <span className="font-semibold text-gray-700">{editCat.name}</span>
            </p>
          </div>
        </div>

        {/* Impact Warning */}
        {editCat.count > 0 ? (
          <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-200 text-amber-900 p-3 rounded-xl text-xs sm:text-sm mb-4">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              سيتم تحديث اسم التصنيف تلقائياً في{" "}
              <span className="font-bold underline text-amber-800">{editCat.count} منتج</span>{" "}
              مرتبط بهذا التصنيف.
            </div>
          </div>
        ) : (
          <div className="bg-gray-50 border border-gray-200 text-gray-600 p-2.5 rounded-xl text-xs mb-4">
            ℹ️ لا توجد منتجات مرتبطة بهذا التصنيف حالياً.
          </div>
        )}

        {/* Form */}
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-gray-700">
                الاسم الجديد للتصنيف <span className="text-red-500">*</span>
              </label>
              <span className="text-[11px] text-gray-400">
                {editName.length}/100 حرف
              </span>
            </div>
            <input
              ref={inputRef}
              type="text"
              value={editName}
              maxLength={100}
              onChange={(e) => onNameChange(e.target.value)}
              className={`w-full border rounded-xl px-3.5 py-2.5 text-sm transition-all focus:outline-none focus:ring-2 ${
                editError
                  ? "border-red-300 focus:ring-red-200 bg-red-50/30"
                  : "border-gray-300 focus:ring-blue-100 focus:border-blue-500 bg-gray-50/30 focus:bg-white"
              }`}
              placeholder="اكتب الاسم الجديد..."
              disabled={editLoading}
              required
            />
            {editError && (
              <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1 font-medium">
                ⚠️ {editError}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button
              type="submit"
              disabled={editLoading || !editName.trim() || !hasChanged}
              className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2.5 px-4 rounded-xl text-sm font-semibold transition-colors shadow-sm disabled:opacity-60"
            >
              {editLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>جاري الحفظ...</span>
                </>
              ) : (
                <>
                  <Pencil className="w-4 h-4" />
                  <span>حفظ التعديلات</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={editLoading}
              className="px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 text-sm font-semibold transition-colors disabled:opacity-60"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
