// Request bounded, consistently sorted chunks. Refuse a repeated page if
// an older backend ignores offset, instead of looping or exporting duplicates.
export async function exportProducts<T extends { _id: string }>(backend: string, fields: string) {
  const result: T[] = [];
  const seen = new Set<string>();
  const limit = 250;
  for (let offset = 0; ; offset += limit) {
    const params = new URLSearchParams({ fields, limit: String(limit), offset: String(offset), fresh: "1" });
    const res = await fetch(backend + "/api/products?" + params, {
      next: { revalidate: 604800, tags: ["products"] },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error("Catalog export unavailable");
    const rows: T[] = await res.json();
    if (!Array.isArray(rows)) throw new Error("Invalid product page");
    for (const row of rows) {
      if (!row._id || seen.has(row._id)) throw new Error("Inconsistent product pages");
      seen.add(row._id);
      result.push(row);
    }
    if (rows.length < limit) return result;
  }
}
