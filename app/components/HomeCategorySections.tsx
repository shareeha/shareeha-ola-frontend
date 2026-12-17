import { LiveBrands } from "./LiveHomeSections";
import type { Product } from "./products/types";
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

export default async function HomeCategorySections() {
  return <LiveBrands initial={await getSections()} />;
}
