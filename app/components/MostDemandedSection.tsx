import { LiveFeatured } from "./LiveHomeSections";
import type { Product } from "./products/types";

const BACKEND =
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "https://aware-truth-production-efe58e05.up.railway.app";

async function getMostDemanded(): Promise<Product[]> {
  // Express already selects fallback products when there are no featured items.
  const response = await fetch(`${BACKEND}/api/products/featured?fresh=1`, {
    next: { revalidate: 604800, tags: ["featured"] },
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error("Featured products unavailable");
  const rows = await response.json();
  if (!Array.isArray(rows)) throw new Error("Invalid featured products");
  return rows.slice(0, 4);
}

export default async function MostDemandedSection() {
  return <LiveFeatured initial={await getMostDemanded()} />;
}
