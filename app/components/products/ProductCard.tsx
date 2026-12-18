"use client";

import { localProductImage } from "@/app/lib/storefront";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ShoppingCart, 
  Check, 
  ArrowLeft,
  CalendarDays
} from "lucide-react";
import type { Product } from "./types";
import { useCartStore } from "../../store/cartStore";
import { useCartPopupStore } from "../../store/cartPopupStore";
import { pushAddToCart } from "../../lib/gtmEvents";

const API = process.env.NEXT_PUBLIC_API_URL || "";
const resolveImgUrl = (src: string) => {
  const local = localProductImage(src);
  if (local) return local;
  if (!src) return "";
  if (src.startsWith("http")) {
    const clean = encodeURI(decodeURI(src));
    if (clean.includes("res.cloudinary.com") && clean.includes("/image/upload/") && !clean.includes("/f_auto")) {
      return clean.replace("/image/upload/", "/image/upload/f_auto,q_auto,w_600,c_limit/");
    }
    return clean;
  }
  const path = src.startsWith("/") ? src : "/" + src;
  return API ? `${API}${encodeURI(decodeURI(path))}` : encodeURI(decodeURI(path));
};
const fmt = (n: number) => n.toLocaleString("en-US");

/**
 * دالة ذكية لاستخراج مواصفات الشريحة / الباقة (البيانات، الصلاحية، الشبكة)
 */
function extractProductSpecs(product: Product) {
  let dataVal = "";
  let validityVal = "";
  let networkVal = product.network || "";

  // 1. فحص جدول المواصفات
  if (product.specifications && Array.isArray(product.specifications)) {
    for (const group of product.specifications) {
      for (const item of group.items || []) {
        const lbl = (item.label || "").trim().toLowerCase();
        const val = (item.value || "").trim();
        if (
          !dataVal &&
          (lbl.includes("إنترنت") ||
            lbl.includes("بيانات") ||
            lbl.includes("حجم") ||
            lbl.includes("سعة") ||
            lbl.includes("data"))
        ) {
          dataVal = val;
        }
        if (
          !validityVal &&
          (lbl.includes("مدة") ||
            lbl.includes("صلاحية") ||
            lbl.includes("فترة") ||
            lbl.includes("اشتراك") ||
            lbl.includes("validity"))
        ) {
          validityVal = val;
        }
        if (
          !networkVal &&
          (lbl.includes("شبكة") || lbl.includes("اتصال") || lbl.includes("network"))
        ) {
          networkVal = val;
        }
      }
    }
  }

  // 2. التحليل الذكي من النص
  const text = `${product.name} ${product.brief || ""}`;

  if (!dataVal) {
    if (/مفتوح|لا محدود/i.test(text)) {
      dataVal = "مفتوح لا محدود";
    } else {
      const match = text.match(/(\d+)\s*(?:جيجا|GB|gb)/i);
      if (match) {
        dataVal = `${match[1]} جيجا`;
      } else {
        const mbMatch = text.match(/(\d+)\s*(?:ميجا|MB|mb)/i);
        if (mbMatch) dataVal = `${mbMatch[1]} ميجا`;
      }
    }
  }

  if (!validityVal) {
    if (/سنة|12\s*شهر/i.test(text)) {
      validityVal = "سنة كاملة";
    } else if (/6\s*(?:أشهر|شهور)/i.test(text)) {
      validityVal = "6 أشهر";
    } else if (/3\s*(?:أشهر|شهور)/i.test(text)) {
      validityVal = "3 أشهر";
    } else if (/28\s*يوم/i.test(text)) {
      validityVal = "28 يوم";
    } else if (/شهر|30\s*يوم/i.test(text)) {
      validityVal = "30 يوم";
    } else {
      const dayMatch = text.match(/(\d+)\s*(?:يوم|أيام)/i);
      if (dayMatch) validityVal = `${dayMatch[1]} يوم`;
    }
  }

  if (!networkVal) {
    if (/5g/i.test(text)) {
      networkVal = "5G";
    } else if (/4g/i.test(text)) {
      networkVal = "4G";
    } else {
      networkVal = "5G";
    }
  }

  let cleanNetwork = networkVal || "5G";
  if (cleanNetwork.toLowerCase().includes("5g") && cleanNetwork.toLowerCase().includes("4g")) {
    cleanNetwork = "5G / 4G";
  } else if (cleanNetwork.toLowerCase().includes("5g")) {
    cleanNetwork = "5G";
  } else if (cleanNetwork.toLowerCase().includes("4g")) {
    cleanNetwork = "4G";
  }

  let cleanData = dataVal || "مفتوح لا محدود";
  if (cleanData.includes("لا محدود") || cleanData.includes("مفتوح")) {
    cleanData = "مفتوح لا محدود";
  }

  let cleanValidity = validityVal || "سنة كاملة";
  if (cleanValidity.includes("شهر واحد")) {
    cleanValidity = "30 يوم";
  }

  return {
    data: cleanData,
    validity: cleanValidity,
    network: cleanNetwork,
  };
}

export default function ProductCard({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
  rank?: number;
}) {
  const { name, brand, inStock } = product;

  const image = product.images?.[0] || product.image;
  const resolvedImage = image ? resolveImgUrl(image) : undefined;
  const originalPrice = product.originalPrice || product.price || 0;
  const salePrice = product.salePrice && product.salePrice > 0 ? product.salePrice : undefined;
  const hasDiscount = salePrice != null && salePrice < originalPrice;
  const displayPrice = hasDiscount ? salePrice : originalPrice;
  const discountPct = hasDiscount
    ? Math.round(((originalPrice - salePrice!) / originalPrice) * 100)
    : 0;

  const specs = extractProductSpecs(product);

  const addItem = useCartStore((s) => s.addItem);
  const showPopup = useCartPopupStore((s) => s.show);
  const [loading, setLoading] = useState(false);
  const [added, setAdded] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (inStock === false || loading) return;
    setLoading(true);
    addItem(product);
    try {
      pushAddToCart({
        currency: "SAR",
        value: displayPrice ?? 0,
        items: [
          {
            item_id: product._id,
            item_name: product.name,
            price: displayPrice ?? 0,
            item_brand: product.brand,
            item_category: product.category,
            quantity: 1,
          },
        ],
      });
    } catch {}
    setLoading(false);
    setAdded(true);
    showPopup({
      id: product._id,
      name: product.name,
      image: resolvedImage ?? null,
      price: displayPrice ?? 0,
      hasDiscount,
    });
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setAdded(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="h-full"
    >
      <div
        dir="rtl"
        className="group relative flex flex-col h-full rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 hover:border-[#4f2892]/40 shadow-xs hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden"
      >
        {/* ─── رابط صفحة المنتج (يشمل الصورة واسم المنتج) ─── */}
        <Link
          href={`/product/${product._id}`}
          prefetch={false}
          className="flex flex-col shrink-0"
        >
          {/* صورة المنتج مع وسوم المشغل والخصم */}
          <div className="relative w-full aspect-[4/3] bg-slate-50 overflow-hidden flex items-center justify-center">
            {/* وسم المشغل */}
            {brand && (
              <div className="absolute top-2 right-2 z-20">
                <span className="text-[9.5px] sm:text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-white/95 text-[#4f2892] border border-slate-200/70 shadow-2xs backdrop-blur-xs">
                  {brand}
                </span>
              </div>
            )}

            {/* وسم نسبة الخصم */}
            {hasDiscount && (
              <div className="absolute top-2 left-2 z-20">
                <span className="text-[9.5px] sm:text-[10.5px] font-black px-1.5 sm:px-2 py-0.5 rounded-full bg-rose-500 text-white shadow-xs">
                  -{discountPct}%
                </span>
              </div>
            )}

            {/* قناع نفذت الكمية */}
            {inStock === false && (
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-white/80 backdrop-blur-2xs">
                <span className="text-xs font-bold text-gray-700 bg-white border border-gray-300 px-3 py-1 rounded-full shadow-sm">
                  نفذت الكمية
                </span>
              </div>
            )}

            {/* الصورة */}
            {resolvedImage ? (
              <div className="protected-image-container relative w-full h-full transform group-hover:scale-105 transition-transform duration-500 ease-out select-none">
                <Image
                  src={resolvedImage}
                  alt={name}
                  fill
                  className="object-cover w-full h-full pointer-events-none select-none"
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  priority={priority}
                  loading={priority ? "eager" : "lazy"}
                  draggable={false}
                />
                {/* طبقة حماية شفافة تمنع الحفظ المباشر بالماوس */}
                <div className="absolute inset-0 z-10 bg-transparent select-none" onContextMenu={(e) => e.preventDefault()} />
              </div>
            ) : (
              <div className="flex items-center justify-center w-full h-full text-3xl select-none bg-slate-50">
                📱
              </div>
            )}
          </div>

          {/* ─── اسم المنتج ─── */}
          <div className="px-2.5 pt-2 sm:px-3 sm:pt-2.5">
            <h3 className="text-xs sm:text-[13px] font-bold text-slate-900 group-hover:text-[#4f2892] transition-colors leading-snug line-clamp-2 min-h-[2.3rem]">
              {name}
            </h3>
          </div>
        </Link>

        {/* ─── القسم الأوسط (المواصفات والسعر) - ريسبونسيف 100% بدون أي تداخل ─── */}

        {/* 1. وضع الموبايل (< sm): مواصفات كاملة في الأعلى ثم صف السعر بالأدنى */}
        <div className="sm:hidden px-2.5 py-2 flex flex-col gap-2 my-auto">
          {/* المواصفات الثلاثة */}
          <div className="flex flex-col gap-1.5 bg-slate-50/80 p-2 rounded-xl border border-slate-100">
            {/* البيانات */}
            <div className="flex items-center gap-1.5 text-[10px] text-slate-800">
              <span className="shrink-0 text-[#4f2892]">
                <svg
                  className="w-3.5 h-3.5 stroke-current"
                  viewBox="0 0 24 24"
                  fill="none"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <ellipse cx="12" cy="5" rx="9" ry="3" />
                  <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
                  <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3" />
                </svg>
              </span>
              <span className="font-bold text-slate-600 shrink-0">البيانات:</span>
              <span className="font-black text-slate-900 truncate">{specs.data}</span>
            </div>

            {/* الصلاحية */}
            <div className="flex items-center gap-1.5 text-[10px] text-slate-800">
              <span className="shrink-0 text-[#4f2892]">
                <CalendarDays className="w-3.5 h-3.5 stroke-[2.2]" />
              </span>
              <span className="font-bold text-slate-600 shrink-0">الصلاحية:</span>
              <span className="font-black text-slate-900 truncate">{specs.validity}</span>
            </div>

            {/* الشبكة */}
            <div className="flex items-center gap-1.5 text-[10px] text-slate-800">
              <span className="shrink-0 text-[#4f2892]">
                <svg
                  className="w-3.5 h-3.5 fill-current"
                  viewBox="0 0 24 24"
                >
                  <rect x="2" y="16" width="3.5" height="5" rx="1" />
                  <rect x="8" y="12" width="3.5" height="9" rx="1" />
                  <rect x="14" y="8" width="3.5" height="13" rx="1" />
                  <rect x="20" y="4" width="3.5" height="17" rx="1" />
                </svg>
              </span>
              <span className="font-bold text-slate-600 shrink-0">الشبكة:</span>
              <span className="font-black text-slate-900 truncate">{specs.network}</span>
            </div>
          </div>

          {/* صف السعر بالموبايل */}
          <div className="flex items-baseline justify-between px-0.5">
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-black text-slate-900 tabular-nums leading-none">
                {fmt(displayPrice)}
              </span>
              <span className="text-xs font-black text-[#4f2892]">
                ريال
              </span>
            </div>
            {hasDiscount ? (
              <div className="relative inline-block">
                <span className="text-[11px] text-slate-400 font-semibold tabular-nums">
                  {fmt(originalPrice)} ريال
                </span>
                <span 
                  className="absolute inset-x-[-2px] top-1/2 -translate-y-1/2 h-[1.5px] bg-red-500 transform -rotate-6 pointer-events-none" 
                  aria-hidden="true"
                />
              </div>
            ) : (
              <span className="text-[9px] text-slate-400 font-medium">
                شامل الضريبة
              </span>
            )}
          </div>
        </div>

        {/* 2. وضع الشاشات الأكبر (>= sm): التقسيم الأفقي مع الخط الفاصل المطابق للصورة */}
        <div className="hidden sm:grid sm:grid-cols-12 items-center gap-2 px-3 py-2.5 my-auto">
          {/* العمود الأيمن (المواصفات) */}
          <div className="col-span-7 flex flex-col gap-1.5 pl-1">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-800">
              <span className="shrink-0 text-[#4f2892]">
                <svg
                  className="w-3.5 h-3.5 stroke-current"
                  viewBox="0 0 24 24"
                  fill="none"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <ellipse cx="12" cy="5" rx="9" ry="3" />
                  <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
                  <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3" />
                </svg>
              </span>
              <span className="font-bold text-slate-600 whitespace-nowrap">البيانات:</span>
              <span className="font-black text-slate-900 truncate">{specs.data}</span>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-slate-800">
              <span className="shrink-0 text-[#4f2892]">
                <CalendarDays className="w-3.5 h-3.5 stroke-[2.2]" />
              </span>
              <span className="font-bold text-slate-600 whitespace-nowrap">الصلاحية:</span>
              <span className="font-black text-slate-900 truncate">{specs.validity}</span>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-slate-800">
              <span className="shrink-0 text-[#4f2892]">
                <svg
                  className="w-3.5 h-3.5 fill-current"
                  viewBox="0 0 24 24"
                >
                  <rect x="2" y="16" width="3.5" height="5" rx="1" />
                  <rect x="8" y="12" width="3.5" height="9" rx="1" />
                  <rect x="14" y="8" width="3.5" height="13" rx="1" />
                  <rect x="20" y="4" width="3.5" height="17" rx="1" />
                </svg>
              </span>
              <span className="font-bold text-slate-600 whitespace-nowrap">الشبكة:</span>
              <span className="font-black text-slate-900 truncate">{specs.network}</span>
            </div>
          </div>

          {/* الخط الفاصل الرأسي */}
          <div className="col-span-1 flex justify-center h-full">
            <div className="w-px h-full min-h-[48px] bg-slate-200/90" />
          </div>

          {/* العمود الأيسر (السعر) */}
          <div className="col-span-4 flex flex-col items-center justify-center text-center">
            <div className="flex items-baseline justify-center gap-1">
              <span className="text-xl lg:text-2xl font-black text-slate-900 tabular-nums leading-none">
                {fmt(displayPrice)}
              </span>
              <span className="text-xs font-black text-[#4f2892]">
                ريال
              </span>
            </div>
            {hasDiscount ? (
              <div className="relative mt-1 inline-block">
                <span className="text-xs text-slate-400 font-semibold tabular-nums">
                  {fmt(originalPrice)} ريال
                </span>
                <span 
                  className="absolute inset-x-[-2px] top-1/2 -translate-y-1/2 h-[1.5px] bg-red-500 transform -rotate-6 pointer-events-none" 
                  aria-hidden="true"
                />
              </div>
            ) : (
              <span className="text-[10px] text-slate-400 font-medium mt-0.5">
                شامل الضريبة
              </span>
            )}
          </div>
        </div>

        {/* ─── زر أضف إلى السلة في الأسفل ─── */}
        <div className="p-2.5 sm:p-3 pt-0 mt-auto">
          
          {/* زر أضف إلى السلة البنفسجي البيضاوي */}
          {inStock === false ? (
            <button
              disabled
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              className="w-full h-9 sm:h-10 rounded-full text-xs font-bold text-gray-400 bg-slate-100 cursor-not-allowed flex items-center justify-center"
            >
              نفذت الكمية
            </button>
          ) : (
            <motion.button
              type="button"
              onClick={handleAddToCart}
              whileTap={{ scale: 0.97 }}
              disabled={loading}
              aria-label="أضف إلى السلة"
              className={`w-full h-9 sm:h-10 rounded-full text-xs font-bold transition-all duration-200 flex items-center justify-center sm:justify-between px-3 sm:px-4 cursor-pointer shadow-2xs hover:shadow-md ${
                added
                  ? "bg-emerald-600 text-white"
                  : "bg-[#4f2892] hover:bg-[#3f1d77] active:bg-[#341666] text-white"
              }`}
            >
              <AnimatePresence mode="wait" initial={false}>
                {loading ? (
                  <motion.span
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="w-3.5 h-3.5 mx-auto border-2 border-white border-t-transparent rounded-full animate-spin"
                  />
                ) : added ? (
                  <motion.span
                    key="done"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="flex items-center justify-center gap-1.5 w-full"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                    <span>تمت الإضافة</span>
                  </motion.span>
                ) : (
                  <motion.div
                    key="add"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="flex items-center justify-center sm:justify-between w-full gap-1.5"
                  >
                    {/* السهم يظهر فقط في الشاشات الأكبر لتجنب أي تداخل في الموبايل */}
                    <ArrowLeft className="hidden sm:block w-3.5 h-3.5 stroke-[2.5]" />
                    
                    {/* نص الزر */}
                    <span className="font-bold whitespace-nowrap">أضف إلى السلة</span>

                    {/* أيقونة السلة */}
                    <ShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.2] shrink-0" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          )}

        </div>

      </div>
    </motion.div>
  );
}
