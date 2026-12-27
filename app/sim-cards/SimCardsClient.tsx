"use client";
import { useMemo, useState } from "react";
import { useCatalogList } from "../lib/useCatalogList";
import { sortProducts } from "../lib/sortProducts";
import type { Product } from "../components/products/types";
import { useProductFilters } from "../(categories)/[slug]/components/useProductFilters";
import ProductsGrid from "../(categories)/[slug]/components/ProductsGrid";
import CatalogPage from "../components/CatalogPage";

interface SimCardsClientProps {
  initialProducts?: Product[];
}

export default function SimCardsClient({ initialProducts }: SimCardsClientProps) {
  const [page, setPage] = useState(1);
  const { data, loading } = useCatalogList("category=sim-cards&cardOnly=true", initialProducts);
  const rawProducts = useMemo(() => sortProducts(data), [data]);
  const { filters, filtered } = useProductFilters(rawProducts);

  const [prevFilters, setPrevFilters] = useState(filters);
  if (prevFilters !== filters) { setPrevFilters(filters); if (page !== 1) setPage(1); }


  return (
    <CatalogPage section="sim" count={filtered.length}>
      
      <ProductsGrid
            products={filtered}
            loading={loading}
            page={page}
            onPageChange={setPage}
            emoji="📶"
          />
    </CatalogPage>
  );
}
