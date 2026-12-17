import type { Product } from "../components/products/types";

// ترتيب أولويات الـ brands لشرائح الاتصال والراوترات
const BRAND_ORDER: string[] = ["stc", "STC", "موبايلي", "زين", "سلام", "فيرجن"];

function brandPriority(brand?: string): number {
  if (!brand) return BRAND_ORDER.length;
  const idx = BRAND_ORDER.findIndex(
    (b) =>
      brand.toLowerCase().includes(b.toLowerCase()) ||
      b.toLowerCase().includes(brand.toLowerCase())
  );
  return idx !== -1 ? idx : BRAND_ORDER.length;
}

function parseDurationDays(name?: string): number {
  if (!name) return 0;
  if (/سنتين/.test(name)) return 730;
  const years = name.match(/(\d+)\s*(سنة|سنوات)/);
  if (years) return parseInt(years[1]) * 365;
  if (/سنة/.test(name)) return 365;
  if (/شهرين/.test(name)) return 60;
  const months = name.match(/(\d+)\s*(شهر|شهور|أشهر)/);
  if (months) return parseInt(months[1]) * 30;
  if (/شهر/.test(name)) return 30;
  const weeks = name.match(/(\d+)\s*أسبوع/);
  if (weeks) return parseInt(weeks[1]) * 7;
  const days = name.match(/(\d+)\s*يوم/);
  if (days) return parseInt(days[1]);
  return 0;
}

export function sortProducts(products: Product[], byDuration = false): Product[] {
  // Compute the expensive keys once per card, keeping the input array intact.
  const rows = products.map(product => ({
    product,
    duration: byDuration ? parseDurationDays(product.name) : 0,
    brand: brandPriority(product.brand),
  }));
  rows.sort((left, right) => {
    const durationDiff = right.duration - left.duration;
    if (durationDiff !== 0) return durationDiff;
    const a = left.product;
    const b = right.product;
    const aOrder = a.sortOrder ?? 0;
    const bOrder = b.sortOrder ?? 0;
    if (aOrder !== bOrder) return aOrder - bOrder;
    if (left.brand !== right.brand) return left.brand - right.brand;
    const priceA = a.salePrice ?? a.originalPrice ?? 0;
    const priceB = b.salePrice ?? b.originalPrice ?? 0;
    return priceB - priceA;
  });
  return rows.map(row => row.product);
}
