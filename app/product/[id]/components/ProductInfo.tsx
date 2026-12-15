"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { 
  Wifi, 
  CalendarDays, 
  Zap, 
  ShieldCheck, 
  ShoppingCart, 
  Check, 
  Minus, 
  Plus, 
  Flame, 
  Lock
} from "lucide-react";
import type { Product } from "../../../components/products/types";
import { fmt, getOperatorInfo, extractProductDetails } from "./productUtils";

interface ProductInfoProps {
  product: Product;
  company?: {
    nameAr?: string;
  };
  addedToCart: boolean;
  onAddToCart: (qty: number) => void;
  onDirectCheckout: (qty: number) => void;
}

export default function ProductInfo({
  product,
  addedToCart,
  onAddToCart,
  onDirectCheckout,
}: ProductInfoProps) {
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(false);

  const operator = getOperatorInfo(product.brand, product.name);
  const specs = extractProductDetails(product);

  const originalPrice = product.originalPrice || product.price || 0;
  const salePrice = product.salePrice && product.salePrice > 0 ? product.salePrice : undefined;
  const hasDiscount = salePrice != null && salePrice < originalPrice;
  const finalPrice = hasDiscount ? salePrice! : originalPrice;
  const savings = hasDiscount ? originalPrice - salePrice! : 0;
  const savingsPct = hasDiscount ? Math.round((savings / originalPrice) * 100) : 0;

  const handleAdd = () => {
    if (!product.inStock) return;
    setLoading(true);
    onAddToCart(qty);
    setTimeout(() => setLoading(false), 500);
  };

  const handleDirect = () => {
    if (!product.inStock) return;
    onDirectCheckout(qty);
  };

  return (
    <div className="flex flex-col gap-4 sm:gap-5" dir="rtl">
      
      {/* ── 1. Top Badges Row ── */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        {/* Operator Badge */}
        <span className={`inline-flex items-center gap-1 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[11px] sm:text-xs font-bold ${operator.badgeBg} ${operator.textColor} border ${operator.badgeBorder} shadow-2xs`}>
          <span>{operator.nameAr}</span>
        </span>

        {/* Category Badge */}
        <span className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[11px] sm:text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
          <span>{specs.simType}</span>
        </span>

        {/* Hot Offer Tag */}
        {(product.isFeatured || hasDiscount) && (
          <span className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[11px] sm:text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
            <Flame className="w-3 h-3 text-amber-500 fill-amber-500" />
            <span>عرض مميز</span>
          </span>
        )}
      </div>

      {/* ── 2. Product Title ── */}
      <div className="space-y-1.5">
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 leading-snug tracking-tight">
          {product.name}
        </h1>

        {product.brief && (
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl">
            {product.brief}
          </p>
        )}
      </div>

      {/* ── 3. Key Specs Highlight Grid ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
        
        {/* Data Allowance */}
        <div className="flex flex-col gap-1 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-slate-50/90 border border-slate-200/80 shadow-2xs hover:border-[#02B9FA] transition-colors">
          <div className="flex items-center gap-1.5 text-[#4f2892]">
            <Wifi className="w-3.5 h-3.5 stroke-[2.2]" />
            <span className="text-[10px] text-slate-500 font-bold">البيانات</span>
          </div>
          <span className="text-xs sm:text-[13px] font-black text-slate-900 truncate">
            {specs.data}
          </span>
        </div>

        {/* Validity */}
        <div className="flex flex-col gap-1 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-slate-50/90 border border-slate-200/80 shadow-2xs hover:border-[#02B9FA] transition-colors">
          <div className="flex items-center gap-1.5 text-[#4f2892]">
            <CalendarDays className="w-3.5 h-3.5 stroke-[2.2]" />
            <span className="text-[10px] text-slate-500 font-bold">الصلاحية</span>
          </div>
          <span className="text-xs sm:text-[13px] font-black text-slate-900 truncate">
            {specs.validity}
          </span>
        </div>

        {/* Network */}
        <div className="flex flex-col gap-1 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-slate-50/90 border border-slate-200/80 shadow-2xs hover:border-[#02B9FA] transition-colors">
          <div className="flex items-center gap-1.5 text-[#4f2892]">
            <Zap className="w-3.5 h-3.5 stroke-[2.2]" />
            <span className="text-[10px] text-slate-500 font-bold">الشبكة</span>
          </div>
          <span className="text-xs sm:text-[13px] font-black text-slate-900 truncate">
            {specs.network}
          </span>
        </div>

        {/* Fair Usage Policy */}
        <div className="flex flex-col gap-1 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-slate-50/90 border border-slate-200/80 shadow-2xs hover:border-[#02B9FA] transition-colors">
          <div className="flex items-center gap-1.5 text-[#4f2892]">
            <ShieldCheck className="w-3.5 h-3.5 stroke-[2.2]" />
            <span className="text-[10px] text-slate-500 font-bold">الاستخدام</span>
          </div>
          <span className="text-xs sm:text-[13px] font-black text-slate-900 truncate">
            {specs.fairUsage}
          </span>
        </div>

      </div>

      {/* ── 4. Pricing Box - السعر والخصم بكلمة ريال وبدون لوجو ── */}
      <div className="relative rounded-2xl sm:rounded-3xl p-3.5 sm:p-4 bg-slate-50/90 border border-slate-200/90 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
          
          <div className="space-y-1">
            <div className="flex items-baseline gap-2 flex-wrap">
              {/* السعر الحالي */}
              <div className="flex items-baseline gap-1">
                <span className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tabular-nums leading-none">
                  {fmt(finalPrice)}
                </span>
                <span className="text-xs sm:text-sm font-black text-[#4f2892]">
                  ريال
                </span>
              </div>

              {/* السعر الأصلي المشطوب ونسبة الخصم */}
              {hasDiscount && (
                <div className="flex items-center gap-1.5 mr-1.5">
                  <div className="relative inline-block">
                    <span className="text-xs sm:text-sm text-slate-400 font-semibold tabular-nums">
                      {fmt(originalPrice)} ريال
                    </span>
                    <span 
                      className="absolute inset-x-[-2px] top-1/2 -translate-y-1/2 h-[1.5px] bg-red-500 transform -rotate-6 pointer-events-none" 
                      aria-hidden="true"
                    />
                  </div>
                  
                  <span className="text-[10px] sm:text-xs font-black px-1.5 sm:px-2 py-0.5 rounded-full bg-rose-500 text-white shadow-2xs">
                    -{savingsPct}%
                  </span>
                </div>
              )}
            </div>

            {/* شامل الضريبة */}
            <div className="text-[10px] sm:text-xs text-slate-400 font-medium">
              السعر شامل ضريبة القيمة المضافة
            </div>
          </div>

          {/* مبلغ التوفير */}
          {hasDiscount && (
            <div className="self-start sm:self-center px-2.5 sm:px-3 py-1 rounded-xl bg-rose-50 border border-rose-200/60 text-rose-700 text-[11px] sm:text-xs font-bold">
              وفرت {fmt(savings)} ريال
            </div>
          )}

        </div>
      </div>

      {/* ── 5. Quantity + Two Buttons (أضف للسلة + شراء مباشر) ── */}
      <div className="space-y-3 pt-1">
        
        {/* صف الكمية */}
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-600">الكمية المطلوبة:</span>
          
          <div className="flex items-center rounded-xl border border-slate-200 bg-white p-0.5 shadow-2xs h-9 sm:h-10">
            <button
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              disabled={!product.inStock || qty <= 1}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer"
              title="تقليل الكمية"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-9 text-center font-bold text-slate-900 font-mono text-xs sm:text-sm">
              {qty}
            </span>
            <button
              onClick={() => setQty((q) => q + 1)}
              disabled={!product.inStock}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer"
              title="زيادة الكمية"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* ── الزرارين فقط: أضف للسلة + شراء مباشر ── */}
        {product.inStock === false ? (
          <div className="w-full h-11 sm:h-12 flex items-center justify-center rounded-2xl bg-slate-100 border border-slate-200 text-slate-400 font-bold text-xs sm:text-sm cursor-not-allowed select-none">
            نفذت الكمية حالياً
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            
            {/* 1. زر أضف للسلة */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={handleAdd}
              disabled={loading}
              className={`h-11 sm:h-12 flex items-center justify-center gap-2 px-4 rounded-2xl font-bold text-xs sm:text-sm transition-all duration-200 shadow-xs hover:shadow-md cursor-pointer ${
                addedToCart
                  ? "bg-emerald-600 text-white"
                  : "bg-[#4f2892] hover:bg-[#3f1d77] text-white"
              }`}
            >
              {addedToCart ? (
                <>
                  <Check className="w-4 h-4 stroke-[2.5]" />
                  <span>تمت الإضافة بنجاح ✓</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="w-4 h-4 stroke-[2.2]" />
                  <span>أضف للسلة</span>
                </>
              )}
            </motion.button>

            {/* 2. زر شراء مباشر - يذهب لصفحة الشيك أوت مباشرة */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={handleDirect}
              className="h-11 sm:h-12 flex items-center justify-center gap-2 px-4 rounded-2xl font-black text-xs sm:text-sm bg-[#01226B] hover:bg-[#005AAD] text-white shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer"
            >
              <Zap className="w-4 h-4 text-[#02D3FF] fill-[#02D3FF]" />
              <span>شراء مباشر</span>
            </motion.button>

          </div>
        )}

      </div>

      {/* ── 6. طرق الدفع المتاحة ── */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-100">
        <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-500">
          <Lock className="w-3 h-3 text-slate-400" />
          <span>طرق الدفع المتاحة:</span>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="relative w-9 h-5 bg-white rounded-md border border-slate-200 p-0.5 flex items-center justify-center">
            <Image src="/mada.svg" alt="مدى" width={28} height={15} className="object-contain" />
          </div>
          <div className="relative w-9 h-5 bg-white rounded-md border border-slate-200 p-0.5 flex items-center justify-center">
            <Image src="/Apple-Pay-01.png" alt="Apple Pay" width={28} height={15} className="object-contain" />
          </div>
          <div className="relative w-9 h-5 bg-white rounded-md border border-slate-200 p-0.5 flex items-center justify-center">
            <Image src="/visa.webp" alt="Visa" width={28} height={15} className="object-contain" />
          </div>
          <div className="relative w-9 h-5 bg-white rounded-md border border-slate-200 p-0.5 flex items-center justify-center">
            <Image src="/mastercard.webp" alt="Mastercard" width={28} height={15} className="object-contain" />
          </div>
        </div>
      </div>

    </div>
  );
}
