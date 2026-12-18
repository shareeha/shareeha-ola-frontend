import { LiveBrands } from "./LiveHomeSections";
import type { Product } from "./products/types";
import { sortProducts } from "../lib/sortProducts";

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
  const response = await fetch(`${BACKEND}/api/products/home-sections?fresh=1`, {
    next: { revalidate: 604800, tags: ["home_sections"] },
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error("Home sections unavailable");
  const data: BrandSection[] = await response.json();
  if (!Array.isArray(data)) throw new Error("Invalid home sections");
  return data.map(section => ({
    ...section,
    products: sortProducts(section.products, true).slice(0, 4),
  })).filter(section => section.products.length > 0);
}

export default async function HomeCategorySections() {
  return <LiveBrands initial={await getSections()} />;
}
