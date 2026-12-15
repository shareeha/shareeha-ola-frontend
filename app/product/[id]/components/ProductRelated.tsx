"use client";

import Link from "next/link";
import { Sparkles, ArrowLeft } from "lucide-react";
import type { Product } from "../../../components/products/types";
import ProductCard from "../../../components/products/ProductCard";

interface ProductRelatedProps {
  products: Product[];
}

export default function ProductRelated({ products }: ProductRelatedProps) {
  if (!products || products.length === 0) return null;

  return (
    <section className="mt-10 sm:mt-16 border-t border-slate-200/90 pt-8 sm:pt-12" dir="rtl">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 mb-5 sm:mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200/80 mb-1.5">
            <Sparkles className="w-3 h-3 text-[#02B9FA]" />
            <span className="text-[11px] font-bold text-[#005AAD]">باقات مختارة لك</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[#01226B]">
            باقات وعروض مشابهة قد تناسبك
          </h2>
          <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
            خيارات إضافية تناسب استخدامك اليومي
          </p>
        </div>

        <Link
          href="/all-products"
          prefetch={false}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#005AAD] hover:text-[#01226B] transition-colors py-1 self-start sm:self-auto"
        >
          <span>مشاهدة كل الباقات</span>
          <ArrowLeft className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Grid of Product Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {products.map((p, idx) => (
          <ProductCard key={p._id} product={p} priority={idx < 2} />
        ))}
      </div>

    </section>
  );
}
