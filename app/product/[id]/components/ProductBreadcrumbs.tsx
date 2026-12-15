"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  Home, 
  ChevronLeft, 
  ArrowRight, 
  Share2, 
  Heart, 
  Check 
} from "lucide-react";
import type { Product } from "../../../components/products/types";

interface ProductBreadcrumbsProps {
  product: Product;
}

export default function ProductBreadcrumbs({ product }: ProductBreadcrumbsProps) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    try {
      const favs = JSON.parse(localStorage.getItem("user_favorites") || "[]");
      if (Array.isArray(favs)) {
        setIsFavorite(favs.includes(product._id));
      }
    } catch {}
  }, [product._id]);

  const handleToggleFavorite = () => {
    setIsFavorite((prev) => {
      const next = !prev;
      try {
        const favs = JSON.parse(localStorage.getItem("user_favorites") || "[]");
        const list = Array.isArray(favs) ? favs : [];
        const updated = next
          ? Array.from(new Set([...list, product._id]))
          : list.filter((id: string) => id !== product._id);
        localStorage.setItem("user_favorites", JSON.stringify(updated));
      } catch {}
      return next;
    });
  };

  const handleShare = async () => {
    if (typeof window === "undefined") return;
    const url = window.location.href;
    const title = product.name;

    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {}
  };

  const getCategoryDetails = () => {
    if (product.category === "sim-cards" || /شريحة|شرائح/i.test(product.name)) {
      return { href: "/sim-cards", label: "شرائح الاتصال" };
    }
    if (product.category === "routers" || /راوتر|رواتر/i.test(product.name)) {
      return { href: "/routers", label: "أجهزة الراوتر" };
    }
    if (product.category) {
      return { href: `/${product.category}`, label: product.category };
    }
    return { href: "/all-products", label: "جميع المنتجات" };
  };

  const category = getCategoryDetails();

  return (
    <div className="w-full mb-4 sm:mb-6">
      <div className="flex flex-wrap items-center justify-between gap-2.5 py-1.5 sm:py-2">
        
        {/* Breadcrumb Path */}
        <div className="flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs text-slate-500 overflow-x-auto scrollbar-hide py-0.5">
          <button
            onClick={() => router.back()}
            title="الرجوع للخلف"
            className="flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-slate-50 border border-slate-200/80 text-[#01226B] hover:bg-[#01226B] hover:text-white transition-all shrink-0 ml-1 shadow-2xs cursor-pointer"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <Link
            href="/"
            className="flex items-center gap-1 hover:text-[#005AAD] transition-colors shrink-0"
          >
            <Home className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span className="hidden sm:inline">الرئيسية</span>
          </Link>

          <ChevronLeft className="w-3 h-3 text-slate-400 shrink-0" />

          <Link
            href={category.href}
            className="hover:text-[#005AAD] transition-colors shrink-0 font-medium"
          >
            {category.label}
          </Link>

          {product.brand && (
            <>
              <ChevronLeft className="w-3 h-3 text-slate-400 shrink-0" />
              <span className="text-slate-600 shrink-0">{product.brand}</span>
            </>
          )}

          <ChevronLeft className="w-3 h-3 text-slate-400 shrink-0" />

          <span className="font-bold text-[#01226B] truncate max-w-[130px] sm:max-w-[260px]">
            {product.name}
          </span>
        </div>

        {/* Quick Actions (Share & Wishlist) */}
        <div className="flex items-center gap-1.5 sm:gap-2 mr-auto sm:mr-0">
          
          {/* Share Button */}
          <button
            onClick={handleShare}
            className="relative flex items-center gap-1 px-2.5 py-1.5 rounded-lg sm:rounded-xl bg-white border border-slate-200/80 text-slate-700 hover:text-[#005AAD] hover:border-[#02B9FA] transition-all text-[11px] sm:text-xs font-semibold shadow-2xs cursor-pointer"
            title="مشاركة الرابط"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">تم النسخ!</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">مشاركة</span>
              </>
            )}
          </button>

          {/* Wishlist Heart Button */}
          <button
            onClick={handleToggleFavorite}
            className={`flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl border transition-all shadow-2xs cursor-pointer ${
              isFavorite
                ? "bg-rose-50 border-rose-200 text-rose-500"
                : "bg-white border-slate-200/80 text-slate-600 hover:text-rose-500 hover:border-rose-200"
            }`}
            title={isFavorite ? "إزالة من المفضلة" : "إضافة للمفضلة"}
          >
            <Heart
              className={`w-3.5 h-3.5 transition-transform ${
                isFavorite ? "fill-rose-500 scale-110" : "hover:scale-110"
              }`}
            />
          </button>

        </div>

      </div>
    </div>
  );
}
