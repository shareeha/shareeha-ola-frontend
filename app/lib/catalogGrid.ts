import type { Product } from "../components/products/types";
import { getBackend } from "../api/admin/_lib";

export type CatalogGrid = { products: Product[]; total: number; page: number };

export async function getCatalogGrid(filter: { brand?: string; category?: string }, page = 1): Promise<CatalogGrid> {
  const query = new URLSearchParams({ view: "grid", page: String(page), cardOnly: "true", fresh: "1" });
  if (filter.brand) query.set("brand", filter.brand);
  if (filter.category) query.set("category", filter.category);
  const res = await fetch(getBackend() + "/api/products?" + query, {
    next: { revalidate: 604800, tags: filter.category === "routers" ? ["routers"] : ["products"] },
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error("Catalog temporarily unavailable");
  const data = await res.json();
  if (!Array.isArray(data?.products) || !Number.isInteger(data.total) || !Number.isInteger(data.page)) {
    throw new Error("Unexpected catalog response");
  }
  return data;
}
