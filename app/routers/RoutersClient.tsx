"use client";
import type { CatalogGrid } from "../lib/catalogGrid";
import { useState } from "react";
import { fetchCatalog } from "../lib/storefrontLive";
import ProductsGrid from "../(categories)/[slug]/components/ProductsGrid";
import CatalogPage from "../components/CatalogPage";

export default function RoutersClient({ initial }: { initial: CatalogGrid }) {
  const [result, setResult] = useState<{ base: CatalogGrid; data: CatalogGrid }>();
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const { products: filtered, total, page } = result?.base === initial ? result.data : initial;
  const setPage = async (next: number) => {
    if (next === 1) { setResult(undefined); setFailed(false); return; }
    setLoading(true);
    setFailed(false);
    try {
      const response = await fetchCatalog("category=routers&cardOnly=true&view=grid&page=" + next, AbortSignal.timeout(10000));
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (!Array.isArray(data?.products)) throw new Error();
      setResult({ base: initial, data });
    } catch { setFailed(true); }
    finally { setLoading(false); }
  };

  return (
    <CatalogPage section="routers" count={total}>
      {failed && <p role="alert">تعذر تحميل الصفحة المطلوبة. حاول مرة أخرى.</p>}
      <ProductsGrid
            products={filtered} total={total}
            loading={loading}
            page={page}
            onPageChange={setPage}
            emoji="📡"
          />
    </CatalogPage>
  );
}
