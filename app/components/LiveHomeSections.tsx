"use client";

import { Flame, ArrowLeft, Sparkles } from "lucide-react";
import Link from "next/link";
import type { Product } from "./products/types";
import ProductCard from "./products/ProductCard";
type BrandSection = {
  brand: string;
  products: Product[];
  bannerImages?: string[];
};

const getBrandStyles = (brand: string) => {
  const b = brand.toLowerCase();
  if (b.includes("stc") || b.includes("سوا")) {
    return {
      gradient: "from-purple-600 to-indigo-700",
      pillBg: "bg-purple-50 text-purple-700 border-purple-200",
      accent: "#6B21A8",
      tag: "شبكة STC الرسمية",
    };
  }
  if (b.includes("mobily") || b.includes("موبايلي")) {
    return {
      gradient: "from-cyan-500 to-blue-700",
      pillBg: "bg-cyan-50 text-cyan-800 border-cyan-200",
      accent: "#005AAD",
      tag: "باقات موبايلي المميزة",
    };
  }
  if (b.includes("zain") || b.includes("زين")) {
    return {
      gradient: "from-teal-500 to-emerald-700",
      pillBg: "bg-teal-50 text-teal-800 border-teal-200",
      accent: "#059669",
      tag: "أقوى شبكة 5G زين",
    };
  }
  if (b.includes("virgin") || b.includes("فيرجن")) {
    return {
      gradient: "from-rose-500 to-red-700",
      pillBg: "bg-rose-50 text-rose-800 border-rose-200",
      accent: "#E11D48",
      tag: "باقات فيرجن الاقتصادية",
    };
  }
  if (b.includes("salam") || b.includes("سلام")) {
    return {
      gradient: "from-sky-500 to-blue-700",
      pillBg: "bg-sky-50 text-sky-800 border-sky-200",
      accent: "#0284C7",
      tag: "شبكة سلام الحديثة",
    };
  }
  return {
    gradient: "from-[#02B9FA] to-[#01226B]",
    pillBg: "bg-blue-50 text-[#01226B] border-blue-200",
    accent: "#01226B",
    tag: "باقات مختارة",
  };
};

export function LiveBrands({ initial }: { initial: BrandSection[] }) {
  const sections = initial;
  if (sections.length === 0) return null;

  return (
    <>
      {sections.map((sec, idx) => {
        const brandStyle = getBrandStyles(sec.brand);
        const targetHref = `/all-products?brand=${encodeURIComponent(sec.brand)}`;

        return (
          <section
            key={sec.brand}
            dir="rtl"
            className={`w-full px-3 sm:px-6 lg:px-8 py-10 sm:py-16 ${
              idx % 2 === 1 ? "bg-slate-50/50" : "bg-white"
            }`}
          >
            <div className="max-w-7xl mx-auto">

              {/* Section Header */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
                <div>
                  <div className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-bold border mb-2 ${brandStyle.pillBg}`}>
                    <Sparkles className="w-3 h-3" />
                    <span>{brandStyle.tag}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className={`w-1.5 h-7 rounded-full bg-gradient-to-b ${brandStyle.gradient}`} />
                    <h2 className="text-2xl sm:text-3xl font-black text-[#01226B]">
                      {sec.brand}
                    </h2>
                  </div>
                  <p className="text-gray-500 text-xs sm:text-sm mt-1">
                    أفضل باقات وعروض {sec.brand} مع تفعيل فوري وضمان كامل
                  </p>
                </div>

                <Link
                  href={targetHref}
                  prefetch={false}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-[#01226B] hover:text-[#005AAD] hover:border-[#02B9FA] text-xs font-bold shadow-xs hover:shadow-md transition-all self-start sm:self-end"
                >
                  <span>عرض كل باقات {sec.brand}</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Products Grid */}
              {sec.bannerImages?.length ? (
                <div className="mb-5 flex gap-3 overflow-x-auto snap-x snap-mandatory">
                  {sec.bannerImages.map((url, i) => (
                    <Link key={url + i} href={targetHref} prefetch={false} className="block w-full shrink-0 snap-start">
                      {/* Uploaded banners have variable aspect ratios. */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt={`عروض ${sec.brand}`} loading="lazy" decoding="async"
                        className="w-full max-h-80 rounded-2xl object-contain" />
                    </Link>
                  ))}
                </div>
              ) : null}
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
                {sec.products.map((p) => (
                  <ProductCard key={p._id} product={p} priority={false} />
                ))}
              </div>

            </div>
          </section>
        );
      })}
    </>
  );
}

export function LiveFeatured({ initial }: { initial: Product[] }) {
  const products = initial;
  if (products.length === 0) return null;

  return (
    <section dir="rtl" className="w-full px-3 sm:px-6 lg:px-8 py-10 sm:py-16 relative">
      <div className="max-w-7xl mx-auto">

        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 mb-2.5">
              <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500 animate-pulse" />
              <span className="text-xs font-bold text-amber-900">الأعلى مبيعاً وطلباً</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#01226B]">
              الباقات الأكثر طلباً بالمملكة
            </h2>
            <p className="text-gray-500 text-xs sm:text-sm mt-1">
              الخيارات الأكثر تفضيلاً وتقييماً من قبل عملائنا لسرعتها وتوفيرها المالي
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/all-products"
              prefetch={false}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-[#01226B] hover:text-[#005AAD] hover:border-[#02B9FA] text-xs font-bold shadow-xs hover:shadow-md transition-all"
            >
              <span>مشاهدة كل الباقات</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Products Grid with Ranks */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
          {products.map((p, i) => (
            <ProductCard key={p._id} product={p} priority={false} rank={i + 1} />
          ))}
        </div>

      </div>
    </section>
  );
}
