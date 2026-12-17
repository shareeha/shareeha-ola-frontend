"use client";

import { useEffect, useState } from "react";
import type { Product } from "../components/products/types";
import { useCatalogRevision } from "./catalogUpdates";
import { fetchCatalog } from "./storefrontLive";

const empty: Product[] = [];

export function useCatalogList(query: string, initial?: Product[]) {
  const revision = useCatalogRevision();
  const [result, setResult] = useState<{ query: string; data: Product[] }>();
  const [loading, setLoading] = useState(initial === undefined);
  const useInitial = initial !== undefined && revision === 0;

  useEffect(() => {
    if (useInitial) return;
    const controller = new AbortController();
    const { signal } = controller;
    const timer = window.setTimeout(async () => {
      if (!revision) setLoading(true);
      try {
        const response = await fetchCatalog(query + (revision ? "&fresh=1" : ""), signal);
        if (!response.ok) return;
        const data = await response.json();
        if (!signal.aborted && Array.isArray(data)) setResult({ query, data });
      } catch { /* Keep current data on a transient service failure. */ }
      finally { if (!signal.aborted) setLoading(false); }
    }, 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, revision, useInitial]);

  const data = useInitial ? initial : result?.query === query ? result.data : initial ?? empty;
  return { data, loading: !useInitial && loading };
}
