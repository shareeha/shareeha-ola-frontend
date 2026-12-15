"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Eye, Printer, CreditCard, FileText, CheckCircle, XCircle,
  FileX, Trash2, ChevronLeft, ChevronRight, Search, RefreshCw,
  Copy, Check, CheckSquare, Square
} from "lucide-react";
import { Order, STATUS } from "./[id]/types";

type SortField = "createdAt" | "total" | "status" | "customer";
type SortDir = "asc" | "desc";

interface OrdersResponse {
  orders: Order[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const LIMIT = 20;

export default function OrdersPage() {
  const router = useRouter();

  const [data, setData] = useState<OrdersResponse>({ orders: [], total: 0, page: 1, limit: LIMIT, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | "pending" | "confirmed" | "processing" | "ready_to_ship" | "shipped" | "out_for_delivery" | "delivered" | "cancelled">("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [activeDatePreset, setActiveDatePreset] = useState("all");
  const [page, setPage] = useState(1);
  const [sortField, setSortField] = useState<SortField>("createdAt");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  // Selection & Bulk actions
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = useState("confirmed");
  const [bulkProcessing, setBulkProcessing] = useState(false);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);

  // Status & Delete modals
  const [changingStatus, setChangingStatus] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{ id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  // WhatsApp copy state
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const buildQuery = useCallback((p: number, s: string) => {
    const q = new URLSearchParams({
      page: String(p),
      limit: String(LIMIT),
      sortField,
      sortDir,
    });
    if (s) q.set("search", s.trim());
    if (statusFilter) q.set("status", statusFilter);
    if (dateFrom) q.set("dateFrom", dateFrom);
    if (dateTo) q.set("dateTo", dateTo);
    return q.toString();
  }, [sortField, sortDir, statusFilter, dateFrom, dateTo]);

  const fetchOrders = useCallback(async (p: number, s: string, showLoading = true) => {
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    if (showLoading) setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/admin/orders?${buildQuery(p, s)}`, {
        signal: abortRef.current.signal,
      });
      if (!res.ok) throw new Error("فشل جلب الطلبات");
      const json = await res.json();
      const total = typeof json?.total === "number" ? json.total : 0;
      const totalPages = Number(json?.totalPages ?? json?.pages ?? Math.max(1, Math.ceil(total / LIMIT))) || 1;
      setData({
        orders: Array.isArray(json?.orders) ? json.orders : [],
        total,
        page: Number(json?.page) || p,
        limit: Number(json?.limit) || LIMIT,
        totalPages,
      });
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") return;
      setError("تعذّر تحميل الطلبات، تحقق من الاتصال");
    } finally {
      setLoading(false);
    }
  }, [buildQuery]);

  // Debounce search input without redundant fetches
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [search]);

  // Fetch data on filters/page change
  useEffect(() => {
    fetchOrders(page, debouncedSearch);
  }, [page, debouncedSearch, statusFilter, dateFrom, dateTo, sortField, sortDir, fetchOrders]);

  // Clean selection on data update
  useEffect(() => {
    setSelectedIds((prev) => prev.filter((id) => data.orders.some((o) => o._id === id)));
  }, [data.orders]);

  // Quick Date Presets
  function applyDatePreset(preset: "all" | "today" | "yesterday" | "last7" | "thisMonth") {
    setActiveDatePreset(preset);
    const now = new Date();
    const formatDate = (d: Date) => d.toISOString().split("T")[0];

    if (preset === "all") {
      setDateFrom("");
      setDateTo("");
    } else if (preset === "today") {
      const todayStr = formatDate(now);
      setDateFrom(todayStr);
      setDateTo(todayStr);
    } else if (preset === "yesterday") {
      const y = new Date();
      y.setDate(y.getDate() - 1);
      const yStr = formatDate(y);
      setDateFrom(yStr);
      setDateTo(yStr);
    } else if (preset === "last7") {
      const past = new Date();
      past.setDate(past.getDate() - 6);
      setDateFrom(formatDate(past));
      setDateTo(formatDate(now));
    } else if (preset === "thisMonth") {
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      setDateFrom(formatDate(firstDay));
      setDateTo(formatDate(lastDay));
    }
    setPage(1);
  }

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === "desc" ? "asc" : "desc"));
    } else {
      setSortField(field);
      setSortDir("desc");
    }
    setPage(1);
  }

  function SortIcon({ field }: { field: SortField }) {
    if (sortField !== field) return <span className="text-gray-300 ml-1">↕</span>;
    return <span className="text-purple-600 ml-1">{sortDir === "desc" ? "↓" : "↑"}</span>;
  }

  async function changeStatus(id: string, status: string) {
    setChangingStatus(`${id}-${status}`);
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (res.ok) {
        setData((prev) => ({
          ...prev,
          orders: prev.orders.map((o) => (o._id === id ? { ...o, status: status as Order["status"] } : o)),
        }));
        toast.success("تم تحديث الحالة ✅");
      } else {
        toast.error(json.error || "حدث خطأ");
      }
    } catch {
      toast.error("تعذّر الاتصال بالخادم");
    } finally {
      setChangingStatus(null);
    }
  }

  async function deleteOrder(id: string) {
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/orders/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("تم حذف الطلب ✅");
        if (data.orders.length === 1 && page > 1) {
          setPage((p) => p - 1);
        } else {
          setData((prev) => ({
            ...prev,
            orders: prev.orders.filter((o) => o._id !== id),
            total: Math.max(0, prev.total - 1),
          }));
        }
      } else {
        toast.error("فشل الحذف");
      }
    } catch {
      toast.error("تعذّر الاتصال بالخادم");
    } finally {
      setDeleting(false);
      setConfirmDelete(null);
    }
  }

  // Bulk Selection Helpers
  const allCurrentSelected = data.orders.length > 0 && data.orders.every((o) => selectedIds.includes(o._id));
  function toggleSelectAll() {
    if (allCurrentSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(data.orders.map((o) => o._id));
    }
  }

  function toggleSelectOne(id: string) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  }

  async function handleBulkStatusChange() {
    if (!selectedIds.length) return;
    setBulkProcessing(true);
    try {
      const res = await fetch("/api/admin/orders/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "status", ids: selectedIds, status: bulkStatus }),
      });
      const json = await res.json();
      if (res.ok) {
        setData((prev) => ({
          ...prev,
          orders: prev.orders.map((o) => (selectedIds.includes(o._id) ? { ...o, status: bulkStatus as Order["status"] } : o)),
        }));
        toast.success(`تم تحديث حالة ${selectedIds.length} طلب بنجاح ✅`);
        setSelectedIds([]);
      } else {
        toast.error(json.error || "فشل التحديث المجمع");
      }
    } catch {
      toast.error("تعذّر الاتصال بالخادم");
    } finally {
      setBulkProcessing(false);
    }
  }

  async function handleBulkDelete() {
    if (!selectedIds.length) return;
    setBulkProcessing(true);
    try {
      const res = await fetch("/api/admin/orders/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete", ids: selectedIds }),
      });
      const json = await res.json();
      if (res.ok) {
        toast.success(`تم حذف ${selectedIds.length} طلب بنجاح ✅`);
        setSelectedIds([]);
        setConfirmBulkDelete(false);
        fetchOrders(page, debouncedSearch);
      } else {
        toast.error(json.error || "فشل الحذف المجمع");
      }
    } catch {
      toast.error("تعذّر الاتصال بالخادم");
    } finally {
      setBulkProcessing(false);
    }
  }

  // WhatsApp Helpers
  function copyToClipboard(text: string, id: string) {
    const clean = text.replace(/\D/g, "");
    navigator.clipboard.writeText(clean);
    setCopiedId(id);
    toast.success("تم نسخ الرقم بنجاح 📋");
    setTimeout(() => setCopiedId(null), 2000);
  }

  function getWhatsAppUrl(phone: string, customer: string, orderId: string) {
    const cleanPhone = phone.replace(/\D/g, "");
    const msg = `مرحباً ${customer || "عميلنا العزيز"}، نتواصل معك بخصوص طلبك رقم #${orderId} في منصة أثمل.`;
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
  }

  function clearFilters() {
    setSearch("");
    setDebouncedSearch("");
    setStatusFilter("");
    setDateFrom("");
    setDateTo("");
    setActiveDatePreset("all");
    setPage(1);
    setSortField("createdAt");
    setSortDir("desc");
  }

  const hasFilters = search || statusFilter || dateFrom || dateTo || activeDatePreset !== "all";

  // Pagination — max 7 buttons
  function paginationPages(current: number, total: number): (number | "...")[] {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    const pages: (number | "...")[] = [1];
    if (current > 3) pages.push("...");
    for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) pages.push(i);
    if (current < total - 2) pages.push("...");
    pages.push(total);
    return pages;
  }

  return (
    <div className="min-w-0 overflow-x-hidden" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800">
          الطلبات
          {data.total > 0 && (
            <span className="mr-2 text-sm font-normal text-gray-400">({data.total.toLocaleString("ar-EG")})</span>
          )}
        </h1>
        <button
          onClick={() => fetchOrders(page, debouncedSearch)}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-purple-600 bg-white border border-gray-200 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
        >
          <RefreshCw size={14} className={loading ? "animate-spin text-purple-600" : ""} />
          تحديث
        </button>
      </div>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        {/* Filters Bar */}
        <div className="flex flex-col gap-3 px-4 py-3 border-b border-gray-100">
          <div className="flex flex-col sm:flex-row gap-2">
            {/* Search */}
            <div className="relative flex-1">
              <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full border border-gray-300 rounded-lg pr-8 pl-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="اسم، واتس، هوية، رقم طلب"
              />
            </div>
            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value as typeof statusFilter); setPage(1); }}
              className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
            >
              <option value="">كل الحالات</option>
              <option value="pending">قيد الانتظار</option>
              <option value="confirmed">مؤكد</option>
              <option value="processing">جاري التجهيز</option>
              <option value="ready_to_ship">جاهز للشحن</option>
              <option value="shipped">تم الشحن</option>
              <option value="out_for_delivery">خرج للتسليم</option>
              <option value="delivered">تم التسليم</option>
              <option value="cancelled">ملغي</option>
            </select>
          </div>

          {/* Quick Date Presets Row - Fully Responsive */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1 text-xs">
            <span className="text-gray-500 font-medium shrink-0">فلترة سريعة:</span>
            <div className="flex items-center gap-1.5 flex-wrap overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              {[
                { id: "all", label: "الكل" },
                { id: "today", label: "اليوم" },
                { id: "yesterday", label: "أمس" },
                { id: "last7", label: "آخر 7 أيام" },
                { id: "thisMonth", label: "هذا الشهر" },
              ].map((p) => (
                <button
                  key={p.id}
                  onClick={() => applyDatePreset(p.id as any)}
                  className={`px-2.5 py-1 rounded-md border text-xs whitespace-nowrap transition-colors cursor-pointer ${
                    activeDatePreset === p.id
                      ? "bg-purple-600 text-white border-purple-600 font-semibold shadow-xs"
                      : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Date Range */}
          <div className="flex flex-col sm:flex-row gap-2 items-center">
            <div className="flex items-center gap-2 flex-1">
              <label className="text-xs text-gray-500 whitespace-nowrap">من:</label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => { setDateFrom(e.target.value); setActiveDatePreset(""); setPage(1); }}
                className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div className="flex items-center gap-2 flex-1">
              <label className="text-xs text-gray-500 whitespace-nowrap">إلى:</label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => { setDateTo(e.target.value); setActiveDatePreset(""); setPage(1); }}
                className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="text-xs text-red-500 hover:text-red-700 whitespace-nowrap px-2 py-1.5 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
              >
                مسح الفلاتر
              </button>
            )}
          </div>
        </div>

        {/* Bulk Actions Bar */}
        {selectedIds.length > 0 && (
          <div className="bg-purple-50 border-b border-purple-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="bg-purple-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {selectedIds.length}
              </span>
              <span className="text-sm font-semibold text-purple-900">طلبات محددة</span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={bulkStatus}
                onChange={(e) => setBulkStatus(e.target.value)}
                className="border border-purple-300 rounded-lg px-2 py-1 text-xs bg-white text-gray-700"
              >
                <option value="confirmed">مؤكد</option>
                <option value="processing">جاري التجهيز</option>
                <option value="ready_to_ship">جاهز للشحن</option>
                <option value="shipped">تم الشحن</option>
                <option value="delivered">تم التسليم</option>
                <option value="cancelled">ملغي</option>
              </select>
              <button
                onClick={handleBulkStatusChange}
                disabled={bulkProcessing}
                className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-xs font-semibold px-3 py-1 rounded-lg transition-colors"
              >
                {bulkProcessing ? "جاري..." : "تطبيق الحالة"}
              </button>
              <button
                onClick={() => setConfirmBulkDelete(true)}
                disabled={bulkProcessing}
                className="bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white text-xs font-semibold px-3 py-1 rounded-lg transition-colors"
              >
                حذف المحدد
              </button>
              <button
                onClick={() => setSelectedIds([])}
                className="text-xs text-gray-500 hover:text-gray-700 px-2"
              >
                إلغاء التحديد
              </button>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-gray-300" style={{ WebkitOverflowScrolling: "touch" }}>
          <table className="w-full text-sm text-right" style={{ minWidth: "1100px" }}>
            <thead className="bg-gray-50 text-gray-600 font-semibold text-base">
              <tr>
                <th className="px-3 py-3 w-8 text-center">
                  <button
                    onClick={toggleSelectAll}
                    className="text-gray-400 hover:text-purple-600"
                    title={allCurrentSelected ? "إلغاء تحديد الكل" : "تحديد الكل"}
                  >
                    {allCurrentSelected ? <CheckSquare size={16} className="text-purple-600" /> : <Square size={16} />}
                  </button>
                </th>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3 cursor-pointer select-none hover:text-purple-600" onClick={() => handleSort("customer")}>
                  الاسم <SortIcon field="customer" />
                </th>
                <th className="px-4 py-3">رقم الواتس</th>
                <th className="px-4 py-3">نظام الدفع</th>
                <th className="px-4 py-3 cursor-pointer select-none hover:text-purple-600" onClick={() => handleSort("total")}>
                  الإجمالي <SortIcon field="total" />
                </th>
                <th className="px-4 py-3">الدفعة الأولى</th>
                <th className="px-4 py-3 cursor-pointer select-none hover:text-purple-600" onClick={() => handleSort("createdAt")}>
                  التاريخ <SortIcon field="createdAt" />
                </th>
                <th className="px-4 py-3 cursor-pointer select-none hover:text-purple-600" onClick={() => handleSort("status")}>
                  الحالة <SortIcon field="status" />
                </th>
                <th className="px-4 py-3">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    {Array.from({ length: 10 }).map((__, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-4 bg-gray-200 rounded w-full" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : error ? (
                <tr>
                  <td colSpan={10} className="px-4 py-8 text-center text-red-500">{error}</td>
                </tr>
              ) : data.orders.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-8 text-center text-gray-400">لا توجد طلبات</td>
                </tr>
              ) : (
                data.orders.map((o, i) => {
                  const isSelected = selectedIds.includes(o._id);
                  const st = STATUS[o.status] || { label: o.status, cls: "bg-gray-100 text-gray-700" };

                  return (
                    <tr key={o._id} className={`hover:bg-gray-50 text-base ${isSelected ? "bg-purple-50/40" : ""}`}>
                      <td className="px-3 py-3 text-center">
                        <button
                          onClick={() => toggleSelectOne(o._id)}
                          className="text-gray-400 hover:text-purple-600"
                        >
                          {isSelected ? <CheckSquare size={16} className="text-purple-600" /> : <Square size={16} />}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-gray-400 font-medium">{(page - 1) * LIMIT + i + 1}</td>
                      <td className="px-4 py-3 font-medium text-gray-800">{o.customer || "—"}</td>
                      <td className="px-4 py-3" dir="ltr">
                        {o.whatsapp ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => copyToClipboard(o.whatsapp, o._id)}
                              title="نسخ رقم الواتساب"
                              className="text-gray-400 hover:text-purple-600 transition-colors"
                            >
                              {copiedId === o._id ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
                            </button>
                            <a
                              href={getWhatsAppUrl(o.whatsapp, o.customer, o.orderId)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-green-600 hover:text-green-700 font-medium"
                              title="فتح محادثة واتساب"
                            >
                              {o.whatsapp}
                            </a>
                          </div>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {o.installmentType === "installment" ? `تقسيط ${o.months} شهر` : "كامل"}
                      </td>
                      <td className="px-4 py-3 font-semibold text-gray-800">{o.total} ر.س</td>
                      <td className="px-4 py-3 text-gray-600">
                        {o.installmentType === "installment" ? `${o.downPayment} ر.س` : "—"}
                      </td>
                      <td className="px-4 py-3 text-gray-500">{new Date(o.createdAt).toLocaleDateString("ar-EG")}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${st.cls}`}>
                          {st.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 flex-wrap">
                          <button
                            onClick={() => router.push(`/admin/orders/${o._id}`)}
                            className="inline-flex items-center gap-1 bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold px-2 py-1 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <Eye size={12} /> تعديل
                          </button>
                          <button
                            onClick={() => window.open(`/admin/orders/${o._id}/print`, "_blank")}
                            className="inline-flex items-center gap-1 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold px-2 py-1 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <Printer size={12} /> فاتورة
                          </button>
                          <button
                            onClick={() => window.open(`/admin/orders/${o._id}/receipt`, "_blank")}
                            className="inline-flex items-center gap-1 bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold px-2 py-1 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <CreditCard size={12} /> سند قبض
                          </button>
                          <button
                            onClick={() => window.open(`/admin/orders/${o._id}/contract`, "_blank")}
                            className="inline-flex items-center gap-1 bg-purple-500 hover:bg-purple-600 text-white text-xs font-semibold px-2 py-1 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <FileText size={12} /> عقد التقسيط
                          </button>
                          {o.status !== "confirmed" && (
                            <button
                              disabled={changingStatus === `${o._id}-confirmed`}
                              onClick={() => changeStatus(o._id, "confirmed")}
                              className="inline-flex items-center gap-1 bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white text-xs font-semibold px-2 py-1 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <CheckCircle size={12} /> تأكيد
                            </button>
                          )}
                          {o.status !== "cancelled" && (
                            <button
                              disabled={changingStatus === `${o._id}-cancelled`}
                              onClick={() => changeStatus(o._id, "cancelled")}
                              className="inline-flex items-center gap-1 bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white text-xs font-semibold px-2 py-1 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <XCircle size={12} /> إلغاء
                            </button>
                          )}
                          {o.status === "cancelled" && (
                            <button
                              onClick={() => window.open(`/admin/orders/${o._id}/cancellation`, "_blank")}
                              className="inline-flex items-center gap-1 bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold px-2 py-1 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <FileX size={12} /> فاتورة إلغاء
                            </button>
                          )}
                          <button
                            onClick={() => setConfirmDelete({ id: o._id, name: o.customer || o.orderId })}
                            className="inline-flex items-center gap-1 bg-red-500 hover:bg-red-600 text-white text-xs font-semibold px-2 py-1 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <Trash2 size={12} /> حذف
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

        {/* Pagination */}
        {data.total > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3.5 border-t border-gray-100 text-sm text-gray-600 bg-gray-50/50">
            <div className="flex items-center gap-2">
              <span className="font-medium text-gray-700">
                عرض {(page - 1) * LIMIT + 1}–{Math.min(page * LIMIT, data.total)} من أصل {data.total.toLocaleString("ar-EG")} طلب
              </span>
              <span className="text-xs text-gray-400">
                (صفحة {page} من {data.totalPages})
              </span>
            </div>
            {data.totalPages > 1 && (
              <div className="flex items-center gap-1.5 flex-wrap justify-center">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed text-gray-700 transition-colors shadow-xs"
                >
                  <ChevronRight size={15} />
                  <span>السابق</span>
                </button>
                {paginationPages(page, data.totalPages).map((n, idx) =>
                  n === "..." ? (
                    <span key={`dots-${idx}`} className="px-2 text-gray-400 select-none">…</span>
                  ) : (
                    <button
                      key={n}
                      onClick={() => setPage(n as number)}
                      className={`min-w-8 h-8 px-2 text-xs font-bold rounded-lg border transition-colors ${
                        n === page
                          ? "bg-purple-600 text-white border-purple-600 shadow-xs"
                          : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      {n}
                    </button>
                  )
                )}
                <button
                  onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                  disabled={page === data.totalPages}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed text-gray-700 transition-colors shadow-xs"
                >
                  <span>التالي</span>
                  <ChevronLeft size={15} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" dir="rtl">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-sm text-center">
            <div className="text-4xl mb-3">🗑️</div>
            <h2 className="text-lg font-bold text-gray-800 mb-1">تأكيد الحذف</h2>
            <p className="text-sm text-gray-500 mb-1">هتحذف طلب</p>
            <p className="text-base font-bold text-red-600 mb-4">« {confirmDelete.name} »</p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => deleteOrder(confirmDelete.id)}
                disabled={deleting}
                className="bg-red-500 hover:bg-red-600 disabled:opacity-60 text-white text-sm font-bold px-6 py-2 rounded-lg transition-colors"
              >
                {deleting ? "جاري الحذف..." : "نعم، احذف"}
              </button>
              <button
                onClick={() => setConfirmDelete(null)}
                disabled={deleting}
                className="border border-gray-300 text-gray-700 text-sm font-bold px-6 py-2 rounded-lg hover:bg-gray-50 transition-colors"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Delete Modal */}
      {confirmBulkDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" dir="rtl">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-sm text-center">
            <div className="text-4xl mb-3">⚠️</div>
            <h2 className="text-lg font-bold text-gray-800 mb-1">تأكيد الحذف المجمع</h2>
            <p className="text-sm text-gray-500 mb-3">
              هل أنت متأكد من حذف <span className="font-bold text-red-600">{selectedIds.length}</span> طلبات محددة؟
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={handleBulkDelete}
                disabled={bulkProcessing}
                className="bg-red-500 hover:bg-red-600 disabled:opacity-60 text-white text-sm font-bold px-6 py-2 rounded-lg transition-colors"
              >
                {bulkProcessing ? "جاري الحذف..." : "نعم، احذف الكل"}
              </button>
              <button
                onClick={() => setConfirmBulkDelete(false)}
                disabled={bulkProcessing}
                className="border border-gray-300 text-gray-700 text-sm font-bold px-6 py-2 rounded-lg hover:bg-gray-50 transition-colors"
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
