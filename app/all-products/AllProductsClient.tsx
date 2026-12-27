"use client";
import type { CatalogGrid } from "../lib/catalogGrid";
import { useRouter } from "next/navigation";
import ProductsGrid from "../(categories)/[slug]/components/ProductsGrid";
import CatalogPage from "../components/CatalogPage";

export default function AllProductsClient({ initial, brand }: { initial: CatalogGrid; brand: string }) {
  const router = useRouter();
  const { products: filtered, total, page } = initial;
  const setPage = (next: number) => {
    const params = new URLSearchParams({ page: String(next) });
    if (brand) params.set("brand", brand);
    router.push("/all-products?" + params);
  };
  const loading = false;

  return (
    <CatalogPage section="all" count={total} brand={brand}>
      
      <ProductsGrid
          products={filtered} total={total}
          loading={loading}
          page={page}
          onPageChange={setPage}
          emoji="🛍️"
        />
    </CatalogPage>
  );
}
