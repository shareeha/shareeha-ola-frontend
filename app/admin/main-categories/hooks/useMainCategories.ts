"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import type { Category } from "../types";

const BASE = "/api/admin/main-categories";

function normalizeArabic(str?: string): string {
  if (!str) return "";
  return str
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[\u064B-\u065F]/g, "") // Remove harakat/tashkeel
    .toLowerCase()
    .trim();
}

export type CategoryFilter = "all" | "hasProducts" | "empty";
export type CategorySort = "nameAsc" | "nameDesc" | "countDesc" | "countAsc";

export function useMainCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Search, filter, and sort
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<CategoryFilter>("all");
  const [sortBy, setSortBy] = useState<CategorySort>("countDesc");

  // Add modal state
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Edit modal state
  const [editCat, setEditCat] = useState<Category | null>(null);
  const [editName, setEditName] = useState("");
  const [editError, setEditError] = useState("");
  const [editLoading, setEditLoading] = useState(false);

  // Delete modal state
  const [confirmDelete, setConfirmDelete] = useState<Category | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchCategories = useCallback(async (isManual = false) => {
    if (isManual) setIsRefreshing(true);
    else setFetchLoading(true);

    try {
      const res = await fetch(`${BASE}/extra`, { credentials: "include" });
      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error || "فشل تحميل التصنيفات");
      }
      const data: Category[] = await res.json();
      setCategories(Array.isArray(data) ? data : []);
      if (isManual) toast.success("تم تحديث البيانات");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "فشل تحميل التصنيفات";
      toast.error(msg);
    } finally {
      setFetchLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Statistics
  const stats = useMemo(() => {
    const total = categories.length;
    const withProducts = categories.filter((c) => c.count > 0).length;
    const empty = categories.filter((c) => c.count === 0).length;
    const totalProducts = categories.reduce((sum, c) => sum + (c.count || 0), 0);
    return { total, withProducts, empty, totalProducts };
  }, [categories]);

  // Filtered & Sorted categories
  const filtered = useMemo(() => {
    let result = [...categories];

    // Status filter
    if (filter === "hasProducts") {
      result = result.filter((c) => c.count > 0);
    } else if (filter === "empty") {
      result = result.filter((c) => c.count === 0);
    }

    // Search filter with Arabic normalization
    if (search.trim()) {
      const queryNorm = normalizeArabic(search);
      result = result.filter((c) => normalizeArabic(c.name).includes(queryNorm));
    }

    // Sorting
    result.sort((a, b) => {
      switch (sortBy) {
        case "nameAsc":
          return a.name.localeCompare(b.name, "ar");
        case "nameDesc":
          return b.name.localeCompare(a.name, "ar");
        case "countDesc":
          return b.count - a.count || a.name.localeCompare(b.name, "ar");
        case "countAsc":
          return a.count - b.count || a.name.localeCompare(b.name, "ar");
        default:
          return 0;
      }
    });

    return result;
  }, [categories, filter, search, sortBy]);

  // Optimistic Add
  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return setError("اسم التصنيف لا يمكن أن يكون فارغاً");
    if (trimmed.length > 100) return setError("الاسم طويل جداً (100 حرف كحد أقصى)");

    // Check client-side duplicate
    const exists = categories.some((c) => normalizeArabic(c.name) === normalizeArabic(trimmed));
    if (exists) return setError("التصنيف موجود بالفعل");

    setError("");
    setLoading(true);

    const prevCategories = [...categories];
    // Optimistic UI update
    setCategories((prev) => [...prev, { name: trimmed, count: 0 }]);
    setShowModal(false);
    setName("");

    try {
      const res = await fetch(BASE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        // Rollback
        setCategories(prevCategories);
        setShowModal(true);
        setName(trimmed);
        setError(data.error || "فشل إضافة التصنيف");
        return;
      }
      toast.success(`تم إضافة "${data.name}" بنجاح 🎉`);
    } catch {
      // Rollback
      setCategories(prevCategories);
      setShowModal(true);
      setName(trimmed);
      setError("حدث خطأ أثناء الاتصال بالخادم");
    } finally {
      setLoading(false);
    }
  }

  // Optimistic Edit
  async function handleEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editCat) return;
    const trimmed = editName.trim();
    if (!trimmed) return setEditError("اسم التصنيف لا يمكن أن يكون فارغاً");
    if (trimmed.length > 100) return setEditError("الاسم طويل جداً (100 حرف كحد أقصى)");

    if (trimmed === editCat.name) {
      setEditCat(null);
      return;
    }

    const exists = categories.some(
      (c) => c.name !== editCat.name && normalizeArabic(c.name) === normalizeArabic(trimmed)
    );
    if (exists) return setEditError("التصنيف موجود بالفعل");

    setEditError("");
    setEditLoading(true);

    const prevCategories = [...categories];
    const oldCatName = editCat.name;
    const oldCount = editCat.count;

    // Optimistic UI update
    setCategories((prev) =>
      prev.map((c) => (c.name === oldCatName ? { ...c, name: trimmed } : c))
    );
    setEditCat(null);

    try {
      const res = await fetch(`${BASE}/rename`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ oldName: oldCatName, newName: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        // Rollback
        setCategories(prevCategories);
        setEditCat({ name: oldCatName, count: oldCount });
        setEditError(data.error || "فشل تعديل التصنيف");
        return;
      }
      toast.success("تم حفظ التعديلات بنجاح ✅");
    } catch {
      // Rollback
      setCategories(prevCategories);
      setEditCat({ name: oldCatName, count: oldCount });
      setEditError("حدث خطأ أثناء الاتصال بالخادم");
    } finally {
      setEditLoading(false);
    }
  }

  // Optimistic Delete
  async function confirmDeleteAction() {
    if (!confirmDelete) return;
    const target = confirmDelete;
    setDeleteLoading(true);

    const prevCategories = [...categories];
    // Optimistic UI update
    setCategories((prev) => prev.filter((c) => c.name !== target.name));
    setConfirmDelete(null);

    try {
      const res = await fetch(`${BASE}/remove`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name: target.name }),
      });
      const data = await res.json();
      if (!res.ok) {
        // Rollback
        setCategories(prevCategories);
        toast.error(data.error || "فشل حذف التصنيف");
        return;
      }
      toast.success(`تم حذف "${target.name}" بنجاح ✅`);
    } catch {
      // Rollback
      setCategories(prevCategories);
      toast.error("حدث خطأ أثناء الاتصال بالخادم");
    } finally {
      setDeleteLoading(false);
    }
  }

  return {
    categories,
    filtered,
    search,
    setSearch,
    filter,
    setFilter,
    sortBy,
    setSortBy,
    fetchLoading,
    isRefreshing,
    stats,
    refreshCategories: () => fetchCategories(true),
    // Add
    showModal,
    setShowModal,
    name,
    setName,
    error,
    loading,
    handleAdd,
    // Edit
    editCat,
    setEditCat,
    editName,
    setEditName,
    editError,
    editLoading,
    handleEdit,
    // Delete
    confirmDelete,
    setConfirmDelete,
    deleteLoading,
    confirmDeleteAction,
  };
}
