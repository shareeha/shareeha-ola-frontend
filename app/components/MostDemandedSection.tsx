import StoreUpdates from "./StoreUpdates";
import { LiveFeatured } from "./LiveHomeSections";
import type { Product } from "./products/types";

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
  return <><StoreUpdates /><LiveFeatured initial={await getMostDemanded()} /></>;
}
