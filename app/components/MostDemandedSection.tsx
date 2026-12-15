import Link from "next/link";
import { Flame, ArrowLeft } from "lucide-react";
import type { Product } from "./products/types";
import ProductCard from "./products/ProductCard";

const BACKEND =
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "https://aware-truth-production-efe58e05.up.railway.app";

async function getMostDemanded(): Promise<Product[]> {
  // 1. First attempt: fetch featured products
  try {
    const featuredRes = await fetch(`${BACKEND}/api/products/featured`, {
      next: { revalidate: 86400, tags: ["products", "featured"] },
      signal: AbortSignal.timeout(10000),
    });
    if (featuredRes.ok) {
      const data = await featuredRes.json();
      const list = Array.isArray(data) ? data : data?.products || [];
      if (list.length > 0) return list.slice(0, 4);
    }
  } catch {}

  // 2. Fallback: fetch top products
  try {
    const fallbackRes = await fetch(`${BACKEND}/api/products?limit=4&sort=createdAt`, {
      next: { revalidate: 86400, tags: ["products"] },
      signal: AbortSignal.timeout(10000),
    });
    if (fallbackRes.ok) {
      const fbData = await fallbackRes.json();
      const list = Array.isArray(fbData) ? fbData : fbData?.products || [];
      if (list.length > 0) return list.slice(0, 4);
    }
  } catch {}

  return [];
}

export default async function MostDemandedSection() {
  const products = await getMostDemanded();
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
            <ProductCard key={p._id} product={p} priority={i < 2} rank={i + 1} />
          ))}
        </div>

      </div>
    </section>
  );
}
