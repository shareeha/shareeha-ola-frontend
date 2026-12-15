import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import type { Product } from "./products/types";
import ProductCard from "./products/ProductCard";
import { sortProducts } from "../lib/sortProducts";

type BrandSetting = {
  brand: string;
  showInHome: boolean;
  order: number;
  bannerImages?: string[];
};

type BrandSection = {
  brand: string;
  products: Product[];
  bannerImages?: string[];
};

const BACKEND =
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "https://aware-truth-production-efe58e05.up.railway.app";

async function getSections(): Promise<BrandSection[]> {
  try {
    const singleRes = await fetch(`${BACKEND}/api/products/home-sections`, {
      next: { revalidate: 86400, tags: ["home_sections", "products"] },
      signal: AbortSignal.timeout(10000),
    });
    if (singleRes.ok) {
      const data = await singleRes.json();
      if (Array.isArray(data) && data.length > 0) {
        const processed = data
          .map((sec: BrandSection) => ({
            ...sec,
            products: sortProducts(sec.products || [], true).slice(0, 4),
          }))
          .filter((sec: BrandSection) => sec.products.length > 0);

        if (processed.length > 0) {
          return processed;
        }
      }
    }
  } catch {}

  try {
    const settingsRes = await fetch(`${BACKEND}/api/admin/brands/home-settings`, {
      next: { revalidate: 86400, tags: ["brands-settings"] },
      signal: AbortSignal.timeout(10000),
    });
    if (settingsRes.ok) {
      const settings: BrandSetting[] = await settingsRes.json();
      const visible = settings.filter((s) => s.showInHome).sort((a, b) => a.order - b.order);
      if (visible.length > 0) {
        const results = await Promise.all(
          visible.map(async (s) => {
            try {
              const res = await fetch(
                `${BACKEND}/api/products?brand=${encodeURIComponent(s.brand)}`,
                { next: { revalidate: 86400, tags: ["products"] }, signal: AbortSignal.timeout(10000) }
              );
              const data = res.ok ? await res.json() : [];
              const raw: Product[] = Array.isArray(data) ? data : Array.isArray(data.products) ? data.products : [];
              const products = sortProducts(raw, true).slice(0, 4);
              return { brand: s.brand, products, bannerImages: s.bannerImages || [] };
            } catch {
              return { brand: s.brand, products: [], bannerImages: s.bannerImages || [] };
            }
          })
        );

        const valid = results.filter((s) => s.products.length > 0);
        if (valid.length > 0) {
          return valid;
        }
      }
    }
  } catch {}

  return [];
}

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

export default async function HomeCategorySections() {
  const sections = await getSections();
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
