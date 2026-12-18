"use client";
import { CATALOG_UPDATED_KEY, notifyCatalogUpdated } from "../../lib/catalogUpdates";
import { Suspense, useEffect, useRef, useState, useMemo, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Package,
  Plus,
  Search,
  Pencil,
  Trash2,
  Tag,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Layers,
  ExternalLink,
  Loader2,
  Boxes,
  Download,
  CheckSquare,
  Square,
  MinusSquare,
  SlidersHorizontal,
  ArrowUpDown,
  DollarSign,
  X,
} from "lucide-react";

type Product = {
  _id: string;
  name: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  image?: string;
  inStock?: boolean;
  price?: number;
  originalPrice: number;
  salePrice?: number;
  createdAt?: string;
};

// Friendly mapping from internal slugs to elegant Arabic category names
function formatCategoryLabel(raw?: string): string {
  if (!raw) return "غير مصنف";
  const trimmed = raw.trim();
  const slugMap: Record<string, string> = {
    routers: "راوترات",
    "sim-cards": "شرائح الاتصال",
    "internet-devices": "أجهزة الإنترنت",
    "5g-routers": "راوترات 5G",
    "internet-sims": "شرائح إنترنت",
    "wifi-extenders": "مقويات شبكة",
  };
  return slugMap[trimmed.toLowerCase()] || trimmed;
}

// Normalize Arabic letters for smooth, error-tolerant searching
function normalizeSearchText(str?: string): string {
  if (!str) return "";
  return str
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[\u064B-\u065F]/g, "") // Remove harakat/tashkeel
    .toLowerCase()
    .trim();
}

function ProductsContent() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const [stockFilter, setStockFilter] = useState<"all" | "inStock" | "outOfStock">("all");
  const [sortBy, setSortBy] = useState<"newest" | "priceAsc" | "priceDesc" | "name">("newest");
  const [search, setSearch] = useState("");

  // Single Item Delete Modal
  const [confirmDelete, setConfirmDelete] = useState<{
    id: string;
    name: string;
    category?: string;
    image?: string;
    price?: number;
  } | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Bulk Selection & Bulk Actions
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkActionLoading, setBulkActionLoading] = useState(false);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);

  // Quick Price Edit Modal
  const [quickPriceEdit, setQuickPriceEdit] = useState<{
    product: Product;
    originalPrice: string;
    salePrice: string;
  } | null>(null);
  const [quickPriceLoading, setQuickPriceLoading] = useState(false);

  // Quick in-row stock toggle
  const [togglingStockId, setTogglingStockId] = useState<string | null>(null);

  const searchParams = useSearchParams();
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(() => Math.max(1, parseInt(searchParams.get("page") || "", 10) || 1));
  const PAGE_SIZE = 10;

  function goToPage(page: number) {
    setCurrentPage(page);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  const abortRef = useRef<AbortController | null>(null);

  const [summary, setSummary] = useState({
    total: 0, matched: 0, unavailable: 0, categories: [] as { _id: string; count: number }[],
  });
  const [revision, setRevision] = useState(0);
  const [term, setTerm] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => setTerm(search.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [search]);
  const fetchProducts = useCallback(async () => {
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setFetchError("");
    try {
      const query = new URLSearchParams({ page: String(currentPage), stock: stockFilter, sort: sortBy, q: term });
      if (selectedCat) query.set("category", selectedCat);
      const res = await fetch("/api/admin/products?" + query, { credentials: "include", signal: controller.signal });
      if (!res.ok) throw new Error("فشل تحميل قائمة المنتجات");
      const data = await res.json();
      if (controller.signal.aborted) return;
      if (!Array.isArray(data?.products)) throw new Error("تعذر قراءة صفحة المنتجات");
      setProducts(data.products);
      setSummary({ total: data.total, matched: data.matched, unavailable: data.unavailable, categories: data.categories });
      const lastPage = Math.max(1, Math.ceil(data.matched / PAGE_SIZE));
      if (currentPage > lastPage) setCurrentPage(lastPage);
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") return;
      const msg = err instanceof Error ? err.message : "خطأ أثناء الاتصال بالخادم";
      setFetchError(msg);
      toast.error(msg);
    } finally {
      if (abortRef.current === controller) setLoading(false);
    }
  }, [currentPage, stockFilter, sortBy, selectedCat, term]);

  useEffect(() => {
    let dirty = true;
    let timer: number | undefined;
    const reload = () => {
      if (!dirty || document.hidden) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (document.hidden) return;
        dirty = false;
        void fetchProducts();
      }, 80);
    };
    const changed = (event: StorageEvent) => {
      if (event.key !== CATALOG_UPDATED_KEY) return;
      dirty = true;
      reload();
    };
    reload();
    window.addEventListener("storage", changed);
    document.addEventListener("visibilitychange", reload);
    return () => {
      window.clearTimeout(timer);
      abortRef.current?.abort();
      window.removeEventListener("storage", changed);
      document.removeEventListener("visibilitychange", reload);
    };
  }, [fetchProducts, revision]);

  // Keyboard navigation & body scroll lock for modals
  useEffect(() => {
    const isModalOpen = confirmDelete || confirmBulkDelete || quickPriceEdit;
    if (isModalOpen) {
      document.body.style.overflow = "hidden";
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape" && !deleteLoading && !bulkActionLoading && !quickPriceLoading) {
          setConfirmDelete(null);
          setConfirmBulkDelete(false);
          setQuickPriceEdit(null);
        }
      };
      window.addEventListener("keydown", handleKeyDown);
      return () => {
        document.body.style.overflow = "unset";
        window.removeEventListener("keydown", handleKeyDown);
      };
    } else {
      document.body.style.overflow = "unset";
    }
  }, [confirmDelete, confirmBulkDelete, quickPriceEdit, deleteLoading, bulkActionLoading, quickPriceLoading]);

  // Quick In-Stock Toggle directly from table
  async function toggleProductStock(product: Product) {
    const newStock = product.inStock === false;
    setTogglingStockId(product._id);

    // Optimistically update local state immediately
    setProducts((prev) =>
      prev.map((p) => (p._id === product._id ? { ...p, inStock: newStock } : p))
    );

    try {
      const res = await fetch(`/api/admin/products/${product._id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inStock: newStock }),
      });

      if (!res.ok) {
        setProducts((prev) =>
          prev.map((p) => (p._id === product._id ? { ...p, inStock: !newStock } : p))
        );
        toast.error("فشل تحديث حالة التوفر");
        return;
      }

      notifyCatalogUpdated(product._id);
      setRevision(n => n + 1);
      toast.success(
        newStock ? `أصبح "${product.name}" متوفراً ✅` : `تم تعيين "${product.name}" كغير متوفر`
      );
    } catch {
      setProducts((prev) =>
        prev.map((p) => (p._id === product._id ? { ...p, inStock: !newStock } : p))
      );
      toast.error("خطأ في الاتصال بالخادم");
    } finally {
      setTogglingStockId(null);
    }
  }

  // Quick Price Edit Save
  async function saveQuickPrice() {
    if (!quickPriceEdit) return;
    const { product, originalPrice, salePrice } = quickPriceEdit;
    const origNum = Number(originalPrice);
    const saleNum = salePrice ? Number(salePrice) : undefined;

    if (!origNum || origNum <= 0) {
      return toast.error("يرجى إدخال سعر أساسي صحيح");
    }

    setQuickPriceLoading(true);
    try {
      const res = await fetch(`/api/admin/products/${product._id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalPrice: origNum,
          salePrice: saleNum && saleNum > 0 ? saleNum : "",
        }),
      });

      if (!res.ok) throw new Error();

      setProducts((prev) =>
        prev.map((p) =>
          p._id === product._id
            ? { ...p, originalPrice: origNum, salePrice: saleNum && saleNum > 0 ? saleNum : undefined }
            : p
        )
      );
      setQuickPriceEdit(null);
      notifyCatalogUpdated(product._id);
      setRevision(n => n + 1);
      toast.success(`تم تحديث سعر "${product.name}" بنجاح 💰`);
    } catch {
      toast.error("فشل تحديث السعر، حاول مجدداً");
    } finally {
      setQuickPriceLoading(false);
    }
  }

  // Single Item Delete
  async function confirmDeleteAction() {
    if (!confirmDelete) return;
    const { id, name } = confirmDelete;
    setDeleteLoading(true);

    const previousProducts = [...products];

    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      const text = await res.text();
      const data = text ? JSON.parse(text) : {};

      if (!res.ok) {
        toast.error(data.error || data.message || "فشل حذف الصنف");
        setDeleteLoading(false);
        return;
      }

      // Remove product from state
      const updated = previousProducts.filter((p) => p._id !== id);
      setProducts(updated);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      setConfirmDelete(null);
      notifyCatalogUpdated();
      setRevision(n => n + 1);
      toast.success(`تم حذف "${name}" بنجاح ✅`);

    } catch {
      toast.error("تعذر الاتصال بالخادم، لم يتم الحذف");
    } finally {
      setDeleteLoading(false);
    }
  }

  // Bulk Stock Update
  async function handleBulkStock(inStock: boolean) {
    if (selectedIds.size === 0) return;
    const ids = Array.from(selectedIds);
    setBulkActionLoading(true);

    // Optimistic update
    setProducts((prev) =>
      prev.map((p) => (selectedIds.has(p._id) ? { ...p, inStock } : p))
    );

    try {
      const res = await fetch("/api/admin/products/bulk-stock", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids, inStock }),
      });

      if (!res.ok) throw new Error();

      notifyCatalogUpdated();
      setRevision(n => n + 1);
      toast.success(
        inStock
          ? `تم تعيين ${ids.length} صنف كمتوفر بنجاح ✅`
          : `تم تعيين ${ids.length} صنف كنفد من المخزون`
      );
      setSelectedIds(new Set());
    } catch {
      toast.error("فشل التحديث الجماعي للمخزون");
      fetchProducts(); // Revert on failure
    } finally {
      setBulkActionLoading(false);
    }
  }

  // Bulk Delete Action
  async function handleBulkDelete() {
    if (selectedIds.size === 0) return;
    const ids = Array.from(selectedIds);
    setBulkActionLoading(true);

    try {
      const res = await fetch("/api/admin/products/bulk-delete", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });

      if (!res.ok) throw new Error();

      const count = ids.length;
      setProducts((prev) => prev.filter((p) => !selectedIds.has(p._id)));
      setSelectedIds(new Set());
      setConfirmBulkDelete(false);
      notifyCatalogUpdated();
      setRevision(n => n + 1);
      toast.success(`تم حذف ${count} صنف بنجاح ✅`);
    } catch {
      toast.error("فشل الحذف الجماعي للأصناف");
    } finally {
      setBulkActionLoading(false);
    }
  }

  // Export the entire filtered selection only on explicit request.
  async function exportToCSV() {
    let all: Product[];
    try {
      const response = await fetch("/api/admin/products", { cache: "no-store", credentials: "include" });
      if (!response.ok) throw new Error();
      all = await response.json();
      if (!Array.isArray(all)) throw new Error();
    } catch { toast.error("تعذر تحميل بيانات التصدير"); return; }
    const normQuery = normalizeSearchText(search);

    const result = all.filter((p) => {
      // Category filter
      const rawCat = (p.subCategory || p.category || "").trim() || "غير مصنف";
      const matchCat =
        !selectedCat ||
        rawCat === selectedCat ||
        p.category === selectedCat ||
        p.subCategory === selectedCat;

      // Stock filter
      const matchStock =
        stockFilter === "all"
          ? true
          : stockFilter === "inStock"
          ? p.inStock !== false
          : p.inStock === false;

      // Search filter
      if (!normQuery) return matchCat && matchStock;

      const normName = normalizeSearchText(p.name);
      const normCat = normalizeSearchText(p.category);
      const normSubCat = normalizeSearchText(p.subCategory);
      const normBrand = normalizeSearchText(p.brand);
      const normFormattedCat = normalizeSearchText(formatCategoryLabel(rawCat));

      const matchSearch =
        normName.includes(normQuery) ||
        normCat.includes(normQuery) ||
        normSubCat.includes(normQuery) ||
        normBrand.includes(normQuery) ||
        normFormattedCat.includes(normQuery);

      return matchCat && matchStock && matchSearch;
    });

    // Sorting
    result.sort((a, b) => {
      const priceA = a.salePrice || a.originalPrice || 0;
      const priceB = b.salePrice || b.originalPrice || 0;

      if (sortBy === "priceAsc") return priceA - priceB;
      if (sortBy === "priceDesc") return priceB - priceA;
      if (sortBy === "name") return (a.name || "").localeCompare(b.name || "", "ar");
      return 0; // Default: Keep creation order
    });

    const filtered = result;
    if (filtered.length === 0) return toast.error("لا توجد منتجات لتصديرها");

    const headers = [
      "الاسم",
      "الفئة (الموديل)",
      "القسم العام",
      "الماركة",
      "السعر الأساسي",
      "سعر البيع",
      "حالة التوفر",
    ];

    const rows = filtered.map((p) => [
      `"${(p.name || "").replace(/"/g, '""')}"`,
      `"${formatCategoryLabel(p.subCategory || p.category)}"`,
      `"${formatCategoryLabel(p.category)}"`,
      `"${(p.brand || "").replace(/"/g, '""')}"`,
      p.originalPrice || 0,
      p.salePrice || "",
      p.inStock !== false ? "متوفر" : "نفد من المخزون",
    ]);

    // UTF-8 BOM for Arabic support in Excel
    const csvContent =
      "\uFEFF" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `products_export_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("تم تصدير ملف الإكسيل بنجاح 📊");
  }

  const categoryPills = summary.categories.map(({ _id, count }) => ({
    rawKey: _id, label: formatCategoryLabel(_id), count,
  }));
  const totalPages = Math.ceil(summary.matched / PAGE_SIZE);
  const paginated = products;

  // Bulk Selection Handlers
  const isAllPaginatedSelected = useMemo(() => {
    if (paginated.length === 0) return false;
    return paginated.every((p) => selectedIds.has(p._id));
  }, [paginated, selectedIds]);

  const isSomePaginatedSelected = useMemo(() => {
    return paginated.some((p) => selectedIds.has(p._id)) && !isAllPaginatedSelected;
  }, [paginated, selectedIds, isAllPaginatedSelected]);

  function toggleSelectAllPaginated() {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (isAllPaginatedSelected) {
        paginated.forEach((p) => next.delete(p._id));
      } else {
        paginated.forEach((p) => next.add(p._id));
      }
      return next;
    });
  }

  function toggleSelectOne(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  // Statistics summaries
  const inStockCount = summary.total - summary.unavailable;
  const outOfStockCount = summary.unavailable;

  return (
    <div className="space-y-6 pb-20" dir="rtl">
      {/* Header & Main Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">الأصناف والمنتجات</h1>
            <span className="bg-purple-100 text-purple-700 text-xs font-bold px-2.5 py-0.5 rounded-full">
              {summary.total} صنف
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            إدارة الأصناف، فئات المنتجات، الأسعار، التحديد الجماعي والمخزون
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Export CSV */}
          <button
            onClick={exportToCSV}
            className="inline-flex items-center gap-1.5 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold shadow-2xs transition-all cursor-pointer"
            title="تصدير القائمة المعروضة كملف إكسيل (CSV)"
          >
            <Download size={16} className="text-gray-500" />
            <span>تصدير Excel</span>
          </button>

          {/* New Product Button */}
          <button
            onClick={() => router.push("/admin/products/new")}
            className="inline-flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 active:scale-[0.98] text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-sm transition-all whitespace-nowrap cursor-pointer"
          >
            <Plus size={18} />
            <span>إضافة صنف جديد</span>
          </button>
        </div>
      </div>

      {/* Mini Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div
          onClick={() => { setCurrentPage(1); setStockFilter("all"); setSelectedCat(null); }}
          className={`bg-white border rounded-xl p-3 shadow-2xs cursor-pointer transition ${
            stockFilter === "all" && !selectedCat ? "border-purple-300 ring-2 ring-purple-100" : "border-gray-100 hover:border-gray-200"
          }`}
        >
          <span className="text-[11px] text-gray-400 font-medium block">إجمالي الأصناف</span>
          <span className="text-lg font-bold text-gray-800">{summary.total}</span>
        </div>
        <div
          onClick={() => { setCurrentPage(1); setStockFilter(stockFilter === "inStock" ? "all" : "inStock"); }}
          className={`bg-white border rounded-xl p-3 shadow-2xs cursor-pointer transition ${
            stockFilter === "inStock" ? "border-emerald-300 ring-2 ring-emerald-100" : "border-gray-100 hover:border-gray-200"
          }`}
        >
          <span className="text-[11px] text-emerald-600 font-medium block">متوفر في المخزون</span>
          <span className="text-lg font-bold text-emerald-700">{inStockCount}</span>
        </div>
        <div
          onClick={() => { setCurrentPage(1); setStockFilter(stockFilter === "outOfStock" ? "all" : "outOfStock"); }}
          className={`bg-white border rounded-xl p-3 shadow-2xs cursor-pointer transition ${
            stockFilter === "outOfStock" ? "border-rose-300 ring-2 ring-rose-100" : "border-gray-100 hover:border-gray-200"
          }`}
        >
          <span className="text-[11px] text-rose-500 font-medium block">نفد من المخزون ⚠️</span>
          <span className="text-lg font-bold text-rose-600">{outOfStockCount}</span>
        </div>
        <div className="bg-white border border-gray-100 rounded-xl p-3 shadow-2xs">
          <span className="text-[11px] text-purple-600 font-medium block">الفئات والتصنيفات</span>
          <span className="text-lg font-bold text-purple-700">{categoryPills.length}</span>
        </div>
      </div>

      {/* Category Pills Filter */}
      {categoryPills.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            onClick={() => {
              setSelectedCat(null);
              setCurrentPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
              selectedCat === null
                ? "bg-purple-600 text-white shadow-sm shadow-purple-200"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
            }`}
          >
            <Layers size={13} />
            <span>الكل</span>
            <span className="opacity-80 text-[11px]">({summary.total})</span>
          </button>

          {categoryPills.map((cat) => (
            <button
              key={cat.rawKey}
              onClick={() => {
                setSelectedCat(cat.rawKey === selectedCat ? null : cat.rawKey);
                setCurrentPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                selectedCat === cat.rawKey
                  ? "bg-purple-600 text-white shadow-sm shadow-purple-200"
                  : "bg-white text-gray-700 border border-gray-200 hover:border-purple-200 hover:bg-purple-50/50"
              }`}
            >
              <Tag size={12} className={selectedCat === cat.rawKey ? "text-white" : "text-purple-500"} />
              <span>{cat.label}</span>
              <span
                className={`text-[11px] px-1.5 py-0.2 rounded-full ${
                  selectedCat === cat.rawKey ? "bg-white/20 text-white" : "bg-gray-100 text-gray-600"
                }`}
              >
                {cat.count}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-2xs border border-gray-100 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search size={18} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="ابحث باسم المنتج، الفئة (ايفون 17 برو ماكس)، الماركة..."
            className="w-full pr-10 pl-9 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
          />
          {search && (
            <button
              onClick={() => {
                setSearch("");
                setCurrentPage(1);
              }}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs cursor-pointer"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* Quick Dropdown Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Stock Filter */}
          <div className="flex items-center gap-1.5 text-xs text-gray-600 bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1.5">
            <SlidersHorizontal size={14} className="text-gray-400" />
            <select
              value={stockFilter}
              onChange={(e) => {
                setStockFilter(e.target.value as "all" | "inStock" | "outOfStock");
                setCurrentPage(1);
              }}
              className="bg-transparent text-xs font-medium text-gray-700 focus:outline-none cursor-pointer"
            >
              <option value="all">كل حالات المخزون</option>
              <option value="inStock">متوفر فقط</option>
              <option value="outOfStock">نفد المخزون فقط</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="flex items-center gap-1.5 text-xs text-gray-600 bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1.5">
            <ArrowUpDown size={14} className="text-gray-400" />
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as "newest" | "priceAsc" | "priceDesc" | "name");
              }}
              className="bg-transparent text-xs font-medium text-gray-700 focus:outline-none cursor-pointer"
            >
              <option value="newest">الأحدث أولاً</option>
              <option value="priceAsc">السعر: من الأقل للأعلى</option>
              <option value="priceDesc">السعر: من الأعلى للأقل</option>
              <option value="name">الاسم أبجدياً</option>
            </select>
          </div>

          {/* Reset Filters */}
          {(selectedCat || stockFilter !== "all" || search) && (
            <button
              onClick={() => {
                setSelectedCat(null);
                setStockFilter("all");
                setSearch("");
                setCurrentPage(1);
              }}
              className="text-xs text-rose-600 hover:text-rose-700 font-medium px-2 py-1.5 hover:bg-rose-50 rounded-lg transition cursor-pointer"
            >
              مسح الفلاتر
            </button>
          )}
        </div>
      </div>

      {/* Error State */}
      {fetchError && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
          <AlertTriangle className="w-10 h-10 text-red-500 mx-auto mb-2" />
          <p className="text-red-700 font-semibold mb-3">{fetchError}</p>
          <button
            onClick={fetchProducts}
            className="inline-flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-red-700 transition cursor-pointer"
          >
            <RefreshCw size={16} />
            إعادة المحاولة
          </button>
        </div>
      )}

      {/* Products Table */}
      {!fetchError && (
        <div className="bg-white rounded-2xl shadow-2xs border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right min-w-[850px]">
              <thead className="bg-gray-50/80 text-gray-500 text-xs font-semibold border-b border-gray-100">
                <tr>
                  <th className="px-4 py-3.5 w-10 text-center">
                    <button
                      type="button"
                      onClick={toggleSelectAllPaginated}
                      className="text-gray-400 hover:text-purple-600 transition cursor-pointer"
                      title={isAllPaginatedSelected ? "إلغاء تحديد الكل" : "تحديد الكل في هذه الصفحة"}
                    >
                      {isAllPaginatedSelected ? (
                        <CheckSquare size={17} className="text-purple-600" />
                      ) : isSomePaginatedSelected ? (
                        <MinusSquare size={17} className="text-purple-600" />
                      ) : (
                        <Square size={17} />
                      )}
                    </button>
                  </th>
                  <th className="px-4 py-3.5 w-10 text-center">#</th>
                  <th className="px-5 py-3.5 min-w-[260px]">المنتج</th>
                  <th className="px-5 py-3.5 min-w-[200px]">فئة المنتج (Category/Model)</th>
                  <th className="px-5 py-3.5 min-w-[150px]">السعر (تعديل سريع)</th>
                  <th className="px-5 py-3.5 text-center min-w-[130px]">حالة التوفر (بنقرة واحدة)</th>
                  <th className="px-5 py-3.5 text-center min-w-[120px]">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {/* Skeleton Loader during Initial Load */}
                {loading ? (
                  Array.from({ length: 5 }).map((_, idx) => (
                    <tr key={idx} className="animate-pulse">
                      <td className="px-4 py-4 text-center">
                        <div className="w-4 h-4 bg-gray-200 rounded mx-auto" />
                      </td>
                      <td className="px-4 py-4 text-center">
                        <div className="w-4 h-4 bg-gray-200 rounded mx-auto" />
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl bg-gray-200 shrink-0" />
                          <div className="space-y-1.5 flex-1">
                            <div className="w-3/4 h-4 bg-gray-200 rounded" />
                            <div className="w-1/2 h-3 bg-gray-100 rounded" />
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="w-28 h-6 bg-gray-200 rounded-lg" />
                      </td>
                      <td className="px-5 py-4">
                        <div className="w-20 h-4 bg-gray-200 rounded" />
                      </td>
                      <td className="px-5 py-4 text-center">
                        <div className="w-16 h-5 bg-gray-200 rounded-full mx-auto" />
                      </td>
                      <td className="px-5 py-4 text-center">
                        <div className="w-16 h-8 bg-gray-200 rounded-lg mx-auto" />
                      </td>
                    </tr>
                  ))
                ) : paginated.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center">
                      <div className="max-w-xs mx-auto text-gray-400">
                        <Boxes className="w-12 h-12 mx-auto mb-2 opacity-30 text-gray-400" />
                        <p className="font-semibold text-gray-700 mb-1">
                          {search || selectedCat || stockFilter !== "all"
                            ? "لا توجد أصناف مطابقة لخيارات الفلترة"
                            : "لا توجد أصناف مسجلة"}
                        </p>
                        <p className="text-xs text-gray-400">
                          {search || selectedCat || stockFilter !== "all"
                            ? "جرّب تغيير خيارات البحث أو إعادة ضبط الفلاتر"
                            : "ابدأ بإضافة أول منتج إلى متجرك الآن"}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginated.map((p, i) => {
                    const mainPrice = p.originalPrice || p.price || 0;
                    const sale =
                      p.salePrice && p.salePrice > 0 && p.salePrice < mainPrice ? p.salePrice : null;
                    const indexNum = (currentPage - 1) * PAGE_SIZE + i + 1;

                    // Specific category representation (subCategory e.g. "ايفون 17 برو ماكس", or fallback to category)
                    const rawSpecific = p.subCategory || p.category || "غير مصنف";
                    const formattedCat = formatCategoryLabel(rawSpecific);
                    const formattedParent = p.category ? formatCategoryLabel(p.category) : null;
                    const isToggling = togglingStockId === p._id;
                    const isSelected = selectedIds.has(p._id);
                    const isOutOfStock = p.inStock === false;

                    return (
                      <tr
                        key={p._id}
                        className={`transition-colors ${
                          isSelected
                            ? "bg-purple-50/40"
                            : isOutOfStock
                            ? "bg-rose-50/20 hover:bg-rose-50/40"
                            : "hover:bg-purple-50/20"
                        }`}
                      >
                        {/* Checkbox */}
                        <td className="px-4 py-4 text-center">
                          <button
                            type="button"
                            onClick={() => toggleSelectOne(p._id)}
                            className="text-gray-400 hover:text-purple-600 transition cursor-pointer"
                          >
                            {isSelected ? (
                              <CheckSquare size={17} className="text-purple-600" />
                            ) : (
                              <Square size={17} />
                            )}
                          </button>
                        </td>

                        {/* Index */}
                        <td className="px-4 py-4 text-center text-xs font-mono text-gray-400">
                          {indexNum}
                        </td>

                        {/* Product info */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-gray-50 border border-gray-200/80 overflow-hidden shrink-0 flex items-center justify-center p-1 group">
                              {p.image ? (
                                <img
                                  src={p.image}
                                  alt={p.name}
                                  className="w-full h-full object-contain transition-transform group-hover:scale-105"
                                  loading="lazy"
                                />
                              ) : (
                                <Package className="w-6 h-6 text-gray-300" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-gray-900 text-sm leading-snug line-clamp-1">
                                {p.name}
                              </p>
                              <div className="flex items-center gap-2 mt-0.5">
                                {p.brand && (
                                  <span className="text-[11px] text-gray-500 font-medium">
                                    {p.brand}
                                  </span>
                                )}
                                {isOutOfStock && (
                                  <span className="text-[10px] text-rose-600 font-bold bg-rose-100 px-1.5 py-0.2 rounded">
                                    نفد المخزون
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Category & Model Pill */}
                        <td className="px-5 py-4">
                          <div className="flex flex-col gap-1 items-start">
                            <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-purple-50 to-indigo-50 text-purple-700 border border-purple-200/70 text-xs font-bold px-3 py-1 rounded-lg shadow-2xs">
                              <Tag size={12} className="text-purple-600 shrink-0" />
                              {formattedCat}
                            </span>
                            {formattedParent && formattedParent !== formattedCat && (
                              <span className="text-[10px] text-gray-400 mr-1">
                                القسم العام: {formattedParent}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Price with Quick Edit Trigger */}
                        <td className="px-5 py-4">
                          <div
                            onClick={() =>
                              setQuickPriceEdit({
                                product: p,
                                originalPrice: String(p.originalPrice || p.price || 0),
                                salePrice: p.salePrice ? String(p.salePrice) : "",
                              })
                            }
                            className="group inline-flex items-center gap-2 cursor-pointer p-1.5 -m-1.5 rounded-lg hover:bg-gray-100 transition"
                            title="اضغط للتعديل السريع للسعر"
                          >
                            {sale ? (
                              <div>
                                <div className="font-bold text-emerald-600 text-sm">
                                  {sale.toLocaleString("ar-SA")} ر.س
                                </div>
                                <div className="text-xs text-gray-400 line-through">
                                  {mainPrice.toLocaleString("ar-SA")} ر.س
                                </div>
                              </div>
                            ) : (
                              <div className="font-bold text-gray-800 text-sm">
                                {mainPrice ? `${mainPrice.toLocaleString("ar-SA")} ر.س` : "مجاناً"}
                              </div>
                            )}
                            <DollarSign
                              size={14}
                              className="text-gray-300 group-hover:text-purple-600 transition"
                            />
                          </div>
                        </td>

                        {/* 1-Click Interactive Stock Toggle */}
                        <td className="px-5 py-4 text-center">
                          <button
                            type="button"
                            onClick={() => toggleProductStock(p)}
                            disabled={isToggling}
                            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full border transition-all cursor-pointer ${
                              p.inStock !== false
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                                : "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100"
                            } ${isToggling ? "opacity-60 cursor-wait" : ""}`}
                            title="اضغط لتغيير حالة التوفر فوراً"
                          >
                            {isToggling ? (
                              <Loader2 size={12} className="animate-spin" />
                            ) : p.inStock !== false ? (
                              <CheckCircle2 size={12} className="text-emerald-600" />
                            ) : (
                              <XCircle size={12} className="text-rose-600" />
                            )}
                            <span>{p.inStock !== false ? "متوفر" : "نفد من المخزون"}</span>
                          </button>
                        </td>

                        {/* Actions */}
                        <td className="px-5 py-4 text-center">
                          <div className="flex items-center justify-center gap-1">
                            {/* Live View in Store */}
                            <a
                              href={`/product/${p._id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-lg text-gray-400 hover:text-purple-600 hover:bg-purple-50 transition"
                              title="معاينة المنتج في المتجر"
                            >
                              <ExternalLink size={16} />
                            </a>

                            {/* Edit Button */}
                            <button
                              onClick={() => router.push(`/admin/products/${p._id}/edit`)}
                              className="p-1.5 rounded-lg text-gray-500 hover:text-purple-600 hover:bg-purple-50 transition cursor-pointer"
                              title="تعديل بيانات المنتج بالكامل"
                            >
                              <Pencil size={16} />
                            </button>

                            {/* Delete Button */}
                            <button
                              onClick={() =>
                                setConfirmDelete({
                                  id: p._id,
                                  name: p.name,
                                  category: formattedCat,
                                  image: p.image,
                                  price: sale || mainPrice,
                                })
                              }
                              className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                              title="حذف المنتج"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination & Count Summary */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
          <p className="text-xs text-gray-500">
            عرض{" "}
            <strong className="text-gray-800">
              {(currentPage - 1) * PAGE_SIZE + 1} -{" "}
              {Math.min(currentPage * PAGE_SIZE, summary.matched)}
            </strong>{" "}
            من أصل <strong className="text-gray-800">{summary.matched}</strong> صنف
          </p>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => goToPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="px-3.5 py-1.5 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            >
              السابق
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 2)
              .map((page, idx, arr) => {
                const prev = arr[idx - 1];
                const showEllipsis = prev && page - prev > 1;
                return (
                  <div key={page} className="flex items-center gap-1.5">
                    {showEllipsis && <span className="text-gray-400 px-1">...</span>}
                    <button
                      onClick={() => goToPage(page)}
                      className={`min-w-[36px] h-9 rounded-xl text-sm font-semibold transition cursor-pointer ${
                        page === currentPage
                          ? "bg-purple-600 text-white shadow-sm shadow-purple-200"
                          : "border border-gray-200 text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      {page}
                    </button>
                  </div>
                );
              })}
            <button
              onClick={() => goToPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="px-3.5 py-1.5 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            >
              التالي
            </button>
          </div>
        </div>
      )}

      {/* Floating Bulk Actions Bar (Appears when 1 or more items are selected) */}
      {selectedIds.size > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-gray-900/95 backdrop-blur-md text-white rounded-2xl shadow-2xl px-5 py-3 border border-gray-800 flex items-center gap-4 flex-wrap animate-in slide-in-from-bottom-5">
          <div className="flex items-center gap-2">
            <span className="bg-purple-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center">
              {selectedIds.size}
            </span>
            <span className="text-xs sm:text-sm font-semibold">أصناف محددة</span>
          </div>

          <div className="h-5 w-px bg-gray-700" />

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleBulkStock(true)}
              disabled={bulkActionLoading}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition disabled:opacity-50 cursor-pointer"
            >
              تعيين كمتوفر
            </button>
            <button
              onClick={() => handleBulkStock(false)}
              disabled={bulkActionLoading}
              className="bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-bold px-3 py-1.5 rounded-lg transition border border-gray-700 disabled:opacity-50 cursor-pointer"
            >
              تعيين كنفد المخزون
            </button>
            <button
              onClick={() => setConfirmBulkDelete(true)}
              disabled={bulkActionLoading}
              className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition disabled:opacity-50 flex items-center gap-1 cursor-pointer"
            >
              <Trash2 size={13} />
              <span>حذف المحدد</span>
            </button>
          </div>

          <div className="h-5 w-px bg-gray-700" />

          <button
            onClick={() => setSelectedIds(new Set())}
            className="text-gray-400 hover:text-white text-xs transition cursor-pointer"
          >
            إلغاء
          </button>
        </div>
      )}

      {/* Quick Price Edit Modal */}
      {quickPriceEdit && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget && !quickPriceLoading) setQuickPriceEdit(null);
          }}
        >
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm text-right border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <DollarSign size={18} className="text-purple-600" />
                <span>تعديل السعر السريع</span>
              </h3>
              <button
                onClick={() => setQuickPriceEdit(null)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-gray-500 mb-4 line-clamp-1">
              المنتج: <strong className="text-gray-800">{quickPriceEdit.product.name}</strong>
            </p>

            <div className="space-y-3 mb-6">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  السعر الأساسي (ر.س) *
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={quickPriceEdit.originalPrice}
                  onChange={(e) =>
                    setQuickPriceEdit((prev) =>
                      prev ? { ...prev, originalPrice: e.target.value } : null
                    )
                  }
                  className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  سعر البيع بعد الخصم (اختياري)
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={quickPriceEdit.salePrice}
                  onChange={(e) =>
                    setQuickPriceEdit((prev) =>
                      prev ? { ...prev, salePrice: e.target.value } : null
                    )
                  }
                  placeholder="اتركه فارغاً إن لم يكن هناك خصم"
                  className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>

            <div className="flex gap-2.5">
              <button
                onClick={saveQuickPrice}
                disabled={quickPriceLoading}
                className="flex-1 bg-purple-600 hover:bg-purple-700 text-white text-sm font-bold py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                {quickPriceLoading && <Loader2 size={15} className="animate-spin" />}
                <span>حفظ السعر</span>
              </button>
              <button
                onClick={() => setQuickPriceEdit(null)}
                disabled={quickPriceLoading}
                className="px-4 border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-medium py-2.5 rounded-xl transition cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Single Delete Modal */}
      {confirmDelete && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deleteLoading) setConfirmDelete(null);
          }}
        >
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm text-center border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-3">
              <Trash2 size={24} />
            </div>
            <h2 className="text-lg font-bold text-gray-900 mb-1">تأكيد حذف الصنف</h2>
            <p className="text-xs text-gray-500 mb-3">
              هل أنت متأكد من حذف هذا الصنف بشكل نهائي؟
            </p>

            <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 mb-3 text-right flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white border border-gray-200 shrink-0 overflow-hidden flex items-center justify-center p-0.5">
                {confirmDelete.image ? (
                  <img src={confirmDelete.image} alt="" className="w-full h-full object-contain" />
                ) : (
                  <Package className="w-5 h-5 text-gray-300" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-gray-900 line-clamp-1">{confirmDelete.name}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  {confirmDelete.category && (
                    <span className="text-[11px] text-purple-600 font-medium">{confirmDelete.category}</span>
                  )}
                  {confirmDelete.price ? (
                    <span className="text-[11px] text-gray-500">{confirmDelete.price.toLocaleString("ar-SA")} ر.س</span>
                  ) : null}
                </div>
              </div>
            </div>

            <p className="text-[11px] text-gray-400 mb-5">
              لن يتمكن العملاء من استعراض أو طلب هذا المنتج في المتجر بعد الحذف.
            </p>

            <div className="flex gap-2.5 justify-center">
              <button
                onClick={confirmDeleteAction}
                disabled={deleteLoading}
                className="flex-1 bg-red-600 hover:bg-red-700 active:scale-[0.98] text-white text-sm font-bold py-2.5 rounded-xl shadow-sm transition disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {deleteLoading && <Loader2 size={15} className="animate-spin" />}
                <span>{deleteLoading ? "جاري الحذف..." : "نعم، احذف الصنف"}</span>
              </button>
              <button
                onClick={() => setConfirmDelete(null)}
                disabled={deleteLoading}
                className="flex-1 border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-medium py-2.5 rounded-xl transition cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Bulk Delete Modal */}
      {confirmBulkDelete && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget && !bulkActionLoading) setConfirmBulkDelete(false);
          }}
        >
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm text-center border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-3">
              <Trash2 size={24} />
            </div>
            <h2 className="text-lg font-bold text-gray-900 mb-1">حذف جماعي للأصناف</h2>
            <p className="text-xs text-gray-500 mb-4">
              أنت على وشك حذف{" "}
              <strong className="text-red-600 font-bold">{selectedIds.size} صنف</strong> دفعة واحدة
              بشكل نهائي من المتجر.
            </p>
            <p className="text-[11px] text-gray-400 mb-5">
              هذا الإجراء لا يمكن التراجع عنه بعد التأكيد.
            </p>

            <div className="flex gap-2.5 justify-center">
              <button
                onClick={handleBulkDelete}
                disabled={bulkActionLoading}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white text-sm font-bold py-2.5 rounded-xl transition disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {bulkActionLoading && <Loader2 size={15} className="animate-spin" />}
                <span>نعم، احذف {selectedIds.size} صنف</span>
              </button>
              <button
                onClick={() => setConfirmBulkDelete(false)}
                disabled={bulkActionLoading}
                className="flex-1 border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-medium py-2.5 rounded-xl transition cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-gray-400 space-y-3">
          <div className="w-8 h-8 border-3 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm">جاري تحميل الأصناف...</p>
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
