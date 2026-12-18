"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { fetchCatalog } from "../lib/storefrontLive";
import { useCatalogRevision } from "../lib/catalogUpdates";
import Link from "next/link";
import { Search, X, ArrowUpDown, PackageSearch, ArrowLeft } from "lucide-react";
import ProductCard from "../components/products/ProductCard";
import type { Product } from "../components/products/types";

const POPULAR_BRANDS = ["الكل", "STC", "موبايلي", "زين", "فيرجن", "سلام", "ريد بل"];

export default function SearchClient() {
  const router = useRouter();
  const revision = useCatalogRevision();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery.trim());
  const [selectedBrand, setSelectedBrand] = useState("الكل");
  const [sortBy, setSortBy] = useState<"featured" | "price_asc" | "price_desc" | "newest">("featured");
  const [products, setProducts] = useState<Product[]>([]);
  const [more, setMore] = useState(false);
  const [failed, setFailed] = useState(false);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(false);

  // Sync with URL query
  useEffect(() => {
    setSearchTerm(initialQuery);
    setDebouncedQuery(initialQuery.trim());
  }, [initialQuery]);

  // Debounce user typing before hitting /api/products
  useEffect(() => {
    const trimmed = searchTerm.trim();
    if (trimmed === debouncedQuery) return;
    const t = setTimeout(() => setDebouncedQuery(trimmed), 450);
    return () => clearTimeout(t);
  }, [searchTerm, debouncedQuery]);

  const key = JSON.stringify([debouncedQuery, selectedBrand, sortBy, revision]);
  const [previousKey, setPreviousKey] = useState(key);
  if (key !== previousKey) {
    setPreviousKey(key);
    setOffset(0);
    setMore(false);
    setProducts([]);
  }
  useEffect(() => {
    const q = debouncedQuery;
    setFailed(false);
    if (q !== searchTerm.trim()) { setLoading(true); return; }
    if (q.length === 1) { setProducts([]); setLoading(false); return; }
    setLoading(true);

    const controller = new AbortController();
    const params = new URLSearchParams({ cardOnly: "true" });
    params.set("limit", "25");
    params.set("offset", String(offset));
    params.set("view", "search");
    if (selectedBrand !== "الكل") params.set("brand", selectedBrand);
    if (sortBy.startsWith("price_")) params.set("sort", sortBy);
    if (q) params.set("q", q);
    if (revision) params.set("fresh", "1");

    fetchCatalog(params.toString(), controller.signal)
      .then((r) => { if (!r.ok) throw new Error("Search unavailable"); return r.json(); })
      .then((data) => {
        const list = Array.isArray(data) ? data : Array.isArray(data?.products) ? data.products : [];
        if (controller.signal.aborted) return;
        setMore(list.length > 24);
        setProducts(previous => {
          const rows: Product[] = offset ? [...previous, ...list.slice(0, 24)] : list.slice(0, 24);
          return Array.from(new Map(rows.map(row => [row._id, row])).values());
        });
      })
      .catch((err) => {
        if (!controller.signal.aborted && err.name !== "AbortError") {
          setFailed(true);
          setMore(false);
        }
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });

    return () => controller.abort();
  }, [debouncedQuery, searchTerm, revision, offset, selectedBrand, sortBy]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchTerm.trim())}`);
    } else {
      router.push("/search");
    }
  };

  const filteredAndSortedProducts = products;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12" dir="rtl">
      {/* Search Header & Input */}
      <div className="max-w-3xl mx-auto mb-8 text-center">
        <h1 className="text-2xl sm:text-3xl font-black text-[#01226B] mb-3">
          ابحث عن باقتك المفضلة
        </h1>
        <p className="text-sm text-slate-500 mb-6">
          استكشف مئات باقات الإنترنت والشرائح من كبرى شركات الاتصالات في السعودية
        </p>

        <form onSubmit={handleSearchSubmit} className="relative w-full">
          <div className="relative flex items-center">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ابحث باسم الباقة، المشغل، السرعة (مثال: STC لامحدود 5G)..."
              className="w-full pr-12 pl-10 py-3.5 sm:py-4 rounded-2xl bg-white border border-slate-200/90 text-slate-800 text-sm sm:text-base font-medium shadow-xs focus:outline-none focus:border-[#02B9FA] focus:ring-4 focus:ring-[#02B9FA]/10 transition-all placeholder:text-slate-400"
            />
            <div className="absolute right-4 text-slate-400">
              <Search className="w-5 h-5" />
            </div>
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  router.push("/search");
                }}
                className="absolute left-4 p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </form>

        {/* Quick Brand Filter Chips */}
        <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
          <span className="text-xs font-bold text-slate-400 ml-1">الشركات:</span>
          {POPULAR_BRANDS.map((brand) => (
            <button
              key={brand}
              onClick={() => setSelectedBrand(brand)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                selectedBrand === brand
                  ? "bg-[#01226B] text-white shadow-xs"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-700"
              }`}
            >
              {brand}
            </button>
          ))}
        </div>
      </div>

      {/* Control Bar: Results count & Sort */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 mb-6 border-b border-slate-100">
        <div className="text-xs sm:text-sm font-bold text-slate-600">
          {loading ? (
            <span>جاري البحث...</span>
          ) : (
            <span>
              تم العثور على{" "}
              <strong className="text-[#01226B]">{filteredAndSortedProducts.length}</strong> باقة
              {searchTerm && (
                <span>
                  {" "}
                  لكلمة: <span className="text-[#005AAD] font-bold">&ldquo;{searchTerm}&rdquo;</span>
                </span>
              )}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-4 h-4 text-slate-400" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "featured" | "price_asc" | "price_desc")}
            className="text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl px-3 py-1.5 focus:outline-none focus:border-[#005AAD] cursor-pointer"
          >
            <option value="featured">الترتيب الافتراضي</option>
            <option value="price_asc">السعر: من الأقل للأعلى</option>
            <option value="price_desc">السعر: من الأعلى للأقل</option>
          </select>
        </div>
      </div>

      {/* Loading Skeletons */}
      {loading && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-slate-100 p-4 flex flex-col gap-3 animate-pulse"
            >
              <div className="w-full h-44 bg-slate-100 rounded-xl" />
              <div className="h-4 bg-slate-100 rounded-md w-3/4" />
              <div className="h-3 bg-slate-100 rounded-md w-1/2" />
              <div className="h-6 bg-slate-100 rounded-md w-1/3 mt-2" />
              <div className="h-10 bg-slate-100 rounded-xl w-full mt-auto" />
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {failed && <p role="alert" className="text-center py-5">تعذر تحميل نتائج البحث. حاول مرة أخرى.</p>}
      {!loading && !failed && !more && filteredAndSortedProducts.length === 0 && (
        <div className="py-16 text-center max-w-md mx-auto flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 mb-4">
            <PackageSearch className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-[#01226B] mb-2">لا توجد باقات مطابقة</h3>
          <p className="text-xs sm:text-sm text-slate-500 mb-6">
            لم نتمكن من العثور على أي باقة تطابق بحثك. جرّب كلمات بحث عامة أكثر أو تصفح كافة الباقات المتوفرة.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => {
                setSearchTerm("");
                setSelectedBrand("الكل");
                router.push("/search");
              }}
              className="px-4 py-2 text-xs font-bold text-[#01226B] bg-slate-100 hover:bg-slate-200 rounded-xl transition"
            >
              إعادة ضبط البحث
            </button>
            <Link prefetch={false}
              href="/all-products"
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-[#01226B] hover:bg-[#005AAD] rounded-xl transition shadow-xs"
            >
              <span>تصفح جميع الباقات</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Results Grid */}
      {(!loading || offset > 0) && filteredAndSortedProducts.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
          {filteredAndSortedProducts.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
      {more && !loading && (
        <button className="block mx-auto mt-6 rounded-xl bg-[#01226B] px-6 py-3 text-white"
          onClick={() => setOffset(value => value + 24)}>عرض المزيد</button>
      )}
    </div>
  );
}
