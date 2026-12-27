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

} from "lucide-react";
import type { Product } from "../../../components/products/types";
import { fmt, getOperatorInfo, extractProductDetails } from "./productUtils";

interface ProductInfoProps {
  product: Product;
  company?: {
    nameAr?: string;
  };
  qty: number;
  setQty: React.Dispatch<React.SetStateAction<number>>;
  addedToCart: boolean;
  onAddToCart: (qty: number) => void;

}

export default function ProductInfo({
  product,
  qty, setQty,
  addedToCart,
  onAddToCart,

}: ProductInfoProps) {

  const [loading, setLoading] = useState(false);

  const operator = getOperatorInfo(product.brand, product.name);
  const specs = extractProductDetails(product);

  const originalPrice = product.originalPrice || product.price || 0;
  const salePrice = product.salePrice && product.salePrice > 0 ? product.salePrice : undefined;
  const hasDiscount = salePrice != null && salePrice < originalPrice;
  const finalPrice = hasDiscount ? salePrice! : originalPrice;
  const savings = hasDiscount ? originalPrice - salePrice! : 0;
  const savingsPct = hasDiscount ? Math.round((savings / originalPrice) * 100) : 0;
  const subtotalHalalas = Math.round(finalPrice * 100) * qty;
  const savedHalalas = Math.round(savings * 100) * qty;
  const money = (halalas: number) => (halalas / 100).toLocaleString("en-US", {
    minimumFractionDigits: 0, maximumFractionDigits: 2,
  });

  const handleAdd = () => {
    if (!product.inStock) return;
    setLoading(true);
    onAddToCart(qty);
    setTimeout(() => setLoading(false), 500);
  };



  return (
    <div className="flex flex-col gap-4" dir="rtl">
      <div className="flex items-center justify-between gap-3 text-sm">
        <a href="/all-products" className="flex items-center gap-3">
          <span className="rounded-xl bg-[#edf9fb] p-2.5 text-[#08758c]"><Wifi size={22}/></span>
          <span>{operator.nameAr} · {specs.simType}<small className="block mt-1 text-slate-500">عرض المزيد</small></span>
        </a>
        <span className={product.inStock === false ? "text-rose-700" : "text-emerald-700"}>
          ● {product.inStock === false ? "نفدت الكمية" : "متوفر"}
        </span>
      </div>
      {/* ── 2. Product Title ── */}
      <div className="space-y-1.5">
        <h1 className="text-xl sm:text-2xl font-semibold text-[#1b2026] leading-relaxed">
          {product.name}
        </h1>

        {product.brief && (
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl">
            {product.brief}
          </p>
        )}
      </div>

      <a href="#product-details" className="w-fit text-sm font-bold text-[#076e85] hover:underline">اقرأ المزيد ↓</a>
      <section aria-label="سعر المنتج" className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <strong className={hasDiscount ? "text-2xl text-[#c52035]" : "text-2xl text-slate-900"}>
            {fmt(finalPrice)} <Image src="/money-icon.webp" alt="ريال سعودي" width={24} height={20} className="inline-block align-middle"/>
          </strong>
          {hasDiscount && <>
            <del className="text-base text-slate-500">{fmt(originalPrice)} <Image src="/money-icon.webp" alt="ريال سعودي" width={19} height={16} className="inline-block opacity-60"/></del>

          </>}
        </div>
        {hasDiscount && <aside aria-label="توفير المنتج" className="rounded-[14px] border border-[#b3d2d4] bg-gradient-to-l from-[#fafdfd] via-[#e8f8f8] to-[#f6fdfd] p-4 shadow-[0_6px_16px_#174f5914]">
          <div className="flex items-center gap-3 border-b border-[#d6e7e7] pb-4">
            <strong className="shrink-0 rounded-[11px] bg-[#12494f] px-3 py-2 text-base font-extrabold text-white">خصم {savingsPct || "<1"}%</strong>
            <div aria-live="polite">
              <div className="text-xl font-extrabold leading-6 text-[#164854]"><bdi>{money(subtotalHalalas)}</bdi> ريال</div>
              <div className="mt-2 text-xs font-bold text-[#236759]">وفّر <bdi>{money(savedHalalas)}</bdi> ريال</div>
            </div>
          </div>
          <ul aria-label="طرق الدفع" className="mt-2 flex flex-wrap gap-1.5 text-[12px] text-[#3f565b] [&>li]:flex [&>li]:items-center [&>li]:gap-1.5 [&>li]:rounded-lg [&>li]:border [&>li]:border-[#e4ebeb] [&>li]:bg-white [&>li]:px-2 [&>li]:py-1 [&>li]:shadow-xs">
            <li><Image src="/mada.svg" alt="" width={25} height={14} className="h-3.5 w-6 object-contain"/>مدى</li>
            <li><span className="flex flex-col items-center"><Image src="/visa.webp" alt="" width={18} height={8} className="h-2 w-[18px] object-contain"/><Image src="/mastercard.webp" alt="" width={16} height={10} className="h-2.5 w-4 object-contain"/></span>فيزا وماستركارد</li>
            <li><Image src="/Apple-Pay-01.png" alt="" width={22} height={14} className="h-3.5 w-[22px] object-contain"/>Apple Pay</li>
          </ul>

        </aside>}
      </section>

      <div className="space-y-3 pt-1">
        
        {/* صف الكمية */}
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-600">الكمية</span>
          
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


        {product.inStock === false ? (
          <div className="w-full h-11 sm:h-12 flex items-center justify-center rounded-2xl bg-slate-100 border border-slate-200 text-slate-400 font-bold text-xs sm:text-sm cursor-not-allowed select-none">
            نفدت الكمية حالياً
          </div>
        ) : (
          <div className="grid grid-cols-1">
            

            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={handleAdd}
              disabled={loading}
              className={`h-11 sm:h-12 flex items-center justify-center gap-2 px-4 rounded-lg font-bold text-xs sm:text-sm transition-all duration-200 shadow-xs hover:shadow-md cursor-pointer ${
                addedToCart
                  ? "bg-emerald-600 text-white"
                  : "bg-[#08758c] hover:bg-[#065468] text-white"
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



          </div>
        )}

      </div>

      {/* ── 3. Key Specs Highlight Grid ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
        
        {/* Data Allowance */}
        <div className="flex flex-col gap-1 p-3 rounded-lg bg-[#edf9fb]">
          <div className="flex items-center gap-1.5 text-[#08758c]">
            <Wifi className="w-3.5 h-3.5 stroke-[2.2]" />
            <span className="text-[10px] text-slate-500 font-bold">البيانات</span>
          </div>
          <span className="text-xs sm:text-[13px] font-black text-slate-900 truncate">
            {specs.data}
          </span>
        </div>

        {/* Validity */}
        <div className="flex flex-col gap-1 p-3 rounded-lg bg-[#edf9fb]">
          <div className="flex items-center gap-1.5 text-[#08758c]">
            <CalendarDays className="w-3.5 h-3.5 stroke-[2.2]" />
            <span className="text-[10px] text-slate-500 font-bold">الصلاحية</span>
          </div>
          <span className="text-xs sm:text-[13px] font-black text-slate-900 truncate">
            {specs.validity}
          </span>
        </div>

        {/* Network */}
        <div className="flex flex-col gap-1 p-3 rounded-lg bg-[#edf9fb]">
          <div className="flex items-center gap-1.5 text-[#08758c]">
            <Zap className="w-3.5 h-3.5 stroke-[2.2]" />
            <span className="text-[10px] text-slate-500 font-bold">الشبكة</span>
          </div>
          <span className="text-xs sm:text-[13px] font-black text-slate-900 truncate">
            {specs.network}
          </span>
        </div>

        {/* Fair Usage Policy */}
        <div className="flex flex-col gap-1 p-3 rounded-lg bg-[#edf9fb]">
          <div className="flex items-center gap-1.5 text-[#08758c]">
            <ShieldCheck className="w-3.5 h-3.5 stroke-[2.2]" />
            <span className="text-[10px] text-slate-500 font-bold">الاستخدام</span>
          </div>
          <span className="text-xs sm:text-[13px] font-black text-slate-900 truncate">
            {specs.fairUsage}
          </span>
        </div>

      </div>

    </div>
  );
}


