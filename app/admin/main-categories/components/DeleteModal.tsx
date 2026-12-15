"use client";
import { useEffect } from "react";
import { AlertTriangle, Trash2, X, Loader2 } from "lucide-react";
import type { Category } from "../types";

interface DeleteModalProps {
  category: Category;
  loading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export default function DeleteModal({
  category,
  loading = false,
  onConfirm,
  onClose,
}: DeleteModalProps) {
  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !loading) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [loading, onClose]);

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 transition-all animate-in fade-in duration-150"
      dir="rtl"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
    >
      <div className="bg-white rounded-2xl shadow-2xl p-5 sm:p-6 w-full max-w-md border border-gray-100 relative animate-in zoom-in-95 duration-150">
        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={loading}
          className="absolute top-4 left-4 text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50"
          title="إغلاق"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center">
          {/* Danger Icon Badge */}
          <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mb-4 ring-8 ring-red-50/50">
            <Trash2 className="w-7 h-7" />
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-1">
            حذف التصنيف الرئيسي
          </h2>
          <p className="text-sm text-gray-500 mb-3">
            هل أنت متأكد من رغبتك في حذف هذا التصنيف نهائياً؟
          </p>

          {/* Category Highlight */}
          <div className="w-full bg-gray-50 border border-gray-200/80 rounded-xl px-4 py-2.5 mb-4 text-center">
            <span className="text-xs text-gray-400 block mb-0.5">اسم التصنيف</span>
            <span className="text-base sm:text-lg font-bold text-gray-800 break-words">
              {category.name}
            </span>
          </div>

          {/* Impact Warning */}
          {category.count > 0 ? (
            <div className="w-full flex items-start gap-2.5 bg-amber-50 border border-amber-200 text-amber-900 p-3 rounded-xl text-xs sm:text-sm text-right mb-5">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">تنبيه هام:</span>
                هذا التصنيف مرتبط بـ{" "}
                <span className="font-bold underline text-amber-800">
                  {category.count} منتج
                </span>
                . عند الحذف، ستتم إزالة التصنيف من كافة هذه المنتجات وستصبح "غير مصنفة".
              </div>
            </div>
          ) : (
            <div className="w-full bg-blue-50 border border-blue-200 text-blue-800 p-3 rounded-xl text-xs sm:text-sm text-right mb-5">
              ℹ️ هذا التصنيف فارغ حالياً ولا توجد أي منتجات مرتبطة به.
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center gap-3 w-full">
            <button
              onClick={onConfirm}
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 px-4 rounded-xl text-sm transition-colors shadow-sm disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>جاري الحذف...</span>
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4" />
                  <span>تأكيد الحذف</span>
                </>
              )}
            </button>
            <button
              onClick={onClose}
              disabled={loading}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2.5 px-4 rounded-xl text-sm transition-colors disabled:opacity-60"
            >
              إلغاء
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
