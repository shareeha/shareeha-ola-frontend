"use client";
import Link from "next/link";
import {
  Folder,
  Boxes,
  Package,
  AlertCircle,
  Search,
  X,
  Pencil,
  Trash2,
  ArrowUpDown,
  RefreshCw,
  ExternalLink,
  Tag,
  CheckCircle2,
} from "lucide-react";
import type { Category } from "../types";
import type { CategoryFilter, CategorySort } from "../hooks/useMainCategories";

interface CategoriesTableProps {
  categories: Category[];
  filtered: Category[];
  search: string;
  filter: CategoryFilter;
  sortBy: CategorySort;
  loading?: boolean;
  isRefreshing?: boolean;
  stats: {
    total: number;
    withProducts: number;
    empty: number;
    totalProducts: number;
  };
  onSearchChange: (v: string) => void;
  onFilterChange: (f: CategoryFilter) => void;
  onSortChange: (s: CategorySort) => void;
  onRefresh: () => void;
  onEdit: (cat: Category) => void;
  onDelete: (cat: Category) => void;
  onAddNew: () => void;
}

export default function CategoriesTable({
  categories,
  filtered,
  search,
  filter,
  sortBy,
  loading,
  isRefreshing,
  stats,
  onSearchChange,
  onFilterChange,
  onSortChange,
  onRefresh,
  onEdit,
  onDelete,
  onAddNew,
}: CategoriesTableProps) {
  return (
    <div className="space-y-4">
      {/* 1. Quick Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Total Categories */}
        <button
          onClick={() => onFilterChange("all")}
          className={`p-3.5 rounded-xl border text-right transition-all text-start ${
            filter === "all"
              ? "bg-blue-50/70 border-blue-300 ring-2 ring-blue-500/20 shadow-xs"
              : "bg-white border-gray-200/80 hover:border-gray-300 shadow-xs"
          }`}
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-medium text-gray-500">إجمالي التصنيفات</span>
            <div className="w-8 h-8 rounded-lg bg-blue-100/70 text-blue-700 flex items-center justify-center">
              <Folder className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-bold text-gray-900">{stats.total}</div>
        </button>

        {/* Active with Products */}
        <button
          onClick={() => onFilterChange("hasProducts")}
          className={`p-3.5 rounded-xl border text-right transition-all text-start ${
            filter === "hasProducts"
              ? "bg-emerald-50/70 border-emerald-300 ring-2 ring-emerald-500/20 shadow-xs"
              : "bg-white border-gray-200/80 hover:border-gray-300 shadow-xs"
          }`}
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-medium text-gray-500">تصنيفات بها منتجات</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-100/70 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-bold text-emerald-700">{stats.withProducts}</div>
        </button>

        {/* Empty Categories */}
        <button
          onClick={() => onFilterChange("empty")}
          className={`p-3.5 rounded-xl border text-right transition-all text-start ${
            filter === "empty"
              ? "bg-amber-50/70 border-amber-300 ring-2 ring-amber-500/20 shadow-xs"
              : "bg-white border-gray-200/80 hover:border-gray-300 shadow-xs"
          }`}
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-medium text-gray-500">تصنيفات فارغة</span>
            <div className="w-8 h-8 rounded-lg bg-amber-100/70 text-amber-700 flex items-center justify-center">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-bold text-amber-700">{stats.empty}</div>
        </button>

        {/* Total Products Linked */}
        <div className="p-3.5 rounded-xl border bg-white border-gray-200/80 shadow-xs text-right">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-medium text-gray-500">إجمالي المنتجات</span>
            <div className="w-8 h-8 rounded-lg bg-purple-100/70 text-purple-700 flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-bold text-purple-700">
            {stats.totalProducts} <span className="text-xs font-normal text-gray-500">منتج</span>
          </div>
        </div>
      </div>

      {/* 2. Main Container with Filter & Controls */}
      <div className="bg-white rounded-xl shadow-xs border border-gray-200/80 overflow-hidden">
        {/* Control Bar */}
        <div className="p-3 sm:p-4 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Right: Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="ابحث عن تصنيف بالاسم..."
              className="w-full pl-9 pr-9 py-2 text-sm bg-gray-50/70 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
            />
            {search && (
              <button
                onClick={() => onSearchChange("")}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5 rounded-full"
                title="مسح البحث"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Left: Filters, Sort, Refresh */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Filter Pills */}
            <div className="flex items-center bg-gray-100 p-1 rounded-lg text-xs font-medium">
              <button
                onClick={() => onFilterChange("all")}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  filter === "all" ? "bg-white text-gray-900 shadow-xs font-bold" : "text-gray-600 hover:text-gray-900"
                }`}
              >
                الكل ({stats.total})
              </button>
              <button
                onClick={() => onFilterChange("hasProducts")}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  filter === "hasProducts" ? "bg-white text-emerald-800 shadow-xs font-bold" : "text-gray-600 hover:text-gray-900"
                }`}
              >
                بها منتجات ({stats.withProducts})
              </button>
              <button
                onClick={() => onFilterChange("empty")}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  filter === "empty" ? "bg-white text-amber-800 shadow-xs font-bold" : "text-gray-600 hover:text-gray-900"
                }`}
              >
                فارغة ({stats.empty})
              </button>
            </div>

            {/* Sort Selector */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as CategorySort)}
                className="appearance-none bg-gray-50 border border-gray-300 text-gray-700 text-xs sm:text-sm rounded-lg pr-7 pl-6 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer font-medium"
              >
                <option value="countDesc">الأكثر منتجات</option>
                <option value="countAsc">الأقل منتجات</option>
                <option value="nameAsc">الاسم (أ - ي)</option>
                <option value="nameDesc">الاسم (ي - أ)</option>
              </select>
              <ArrowUpDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
            </div>

            {/* Refresh Button */}
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              className="p-2 border border-gray-300 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors disabled:opacity-50"
              title="تحديث البيانات"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin text-blue-600" : ""}`} />
            </button>
          </div>
        </div>

        {/* 3. Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-gray-50/80 text-gray-600 font-semibold text-xs border-b border-gray-200/70">
              <tr>
                <th className="px-4 py-3 w-12 text-center">#</th>
                <th className="px-4 py-3">اسم التصنيف</th>
                <th className="px-4 py-3">المنتجات المرتبطة</th>
                <th className="px-4 py-3">الحالة</th>
                <th className="px-4 py-3 text-center w-28">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-4 py-3 text-center">
                      <div className="h-4 w-5 bg-gray-200 rounded mx-auto" />
                    </td>
                    <td className="px-4 py-3">
                      <div className="h-4 w-36 bg-gray-200 rounded" />
                    </td>
                    <td className="px-4 py-3">
                      <div className="h-6 w-20 bg-gray-200 rounded-full" />
                    </td>
                    <td className="px-4 py-3">
                      <div className="h-5 w-16 bg-gray-200 rounded-full" />
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="h-7 w-16 bg-gray-200 rounded-lg mx-auto" />
                    </td>
                  </tr>
                ))
              ) : filtered.length > 0 ? (
                filtered.map((cat, i) => (
                  <tr
                    key={cat.name}
                    className="hover:bg-blue-50/30 transition-colors group"
                  >
                    {/* Index */}
                    <td className="px-4 py-3.5 text-center text-gray-400 font-medium text-xs">
                      {i + 1}
                    </td>

                    {/* Category Name */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-lg bg-gray-100 text-gray-500 flex items-center justify-center shrink-0 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
                          <Tag className="w-3.5 h-3.5" />
                        </span>
                        <span className="font-semibold text-gray-900 text-sm">
                          {cat.name}
                        </span>
                      </div>
                    </td>

                    {/* Products Count */}
                    <td className="px-4 py-3.5">
                      {cat.count > 0 ? (
                        <Link
                          href={`/admin/products?search=${encodeURIComponent(cat.name)}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors border border-blue-200/60"
                          title="عرض المنتجات في هذا التصنيف"
                        >
                          <Boxes className="w-3.5 h-3.5" />
                          <span>{cat.count} منتج</span>
                          <ExternalLink className="w-3 h-3 opacity-60" />
                        </Link>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-500 border border-gray-200/60">
                          لا توجد منتجات
                        </span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3.5">
                      {cat.count > 0 ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                          نشط
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                          فارغ
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3.5 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => onEdit(cat)}
                          className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="تعديل اسم التصنيف"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDelete(cat)}
                          className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="حذف التصنيف"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center">
                    <div className="flex flex-col items-center justify-center max-w-sm mx-auto">
                      <div className="w-12 h-12 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mb-3">
                        <Folder className="w-6 h-6" />
                      </div>
                      <h3 className="text-sm font-bold text-gray-800 mb-1">
                        {search
                          ? `لا توجد تصنيفات تطابق «${search}»`
                          : filter !== "all"
                          ? "لا توجد تصنيفات في هذه الفئة"
                          : "لا توجد أي تصنيفات حالياً"}
                      </h3>
                      <p className="text-xs text-gray-500 mb-4">
                        {search
                          ? "تأكد من كتابة الاسم بالشكل الصحيح أو امسح البحث"
                          : filter !== "all"
                          ? "جرب التبديل إلى فلتر آخر أو عرض الكل"
                          : "ابدأ بإضافة أول تصنيف رئيسي لربط المنتجات به"}
                      </p>
                      {search ? (
                        <button
                          onClick={() => onSearchChange("")}
                          className="text-xs font-semibold text-blue-600 hover:underline"
                        >
                          مسح البحث وعرض الكل
                        </button>
                      ) : filter !== "all" ? (
                        <button
                          onClick={() => onFilterChange("all")}
                          className="text-xs font-semibold text-blue-600 hover:underline"
                        >
                          عرض كل التصنيفات
                        </button>
                      ) : (
                        <button
                          onClick={onAddNew}
                          className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors"
                        >
                          + إضافة تصنيف جديد
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer info bar */}
        {!loading && filtered.length > 0 && (
          <div className="px-4 py-2.5 bg-gray-50/70 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
            <span>
              عرض <strong className="text-gray-700">{filtered.length}</strong> من أصل{" "}
              <strong className="text-gray-700">{categories.length}</strong> تصنيف
            </span>
            {search && (
              <span className="text-blue-600">
                نتائج مطابقة للبحث: «{search}»
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
