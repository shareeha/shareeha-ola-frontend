"use client";
import { useEffect, useState } from "react";

export const CATALOG_UPDATED_EVENT = "catalog:updated";
export const CATALOG_UPDATED_KEY = "catalog:updated-at";
export const CATALOG_REFRESH_EVENT = "catalog:refresh";

export function notifyCatalogUpdated(productId?: string) {
  window.dispatchEvent(new CustomEvent(CATALOG_UPDATED_EVENT, { detail: productId }));
  const prefix = productId ? "product:" + productId + ":" : "";
  try { localStorage.setItem(CATALOG_UPDATED_KEY, prefix + Date.now() + "-" + Math.random()); } catch { /* Same-tab event already sent. */ }
}

export function useCatalogRevision() {
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const refresh = () => setRevision((value) => value + 1);
    window.addEventListener(CATALOG_REFRESH_EVENT, refresh);
    return () => window.removeEventListener(CATALOG_REFRESH_EVENT, refresh);
  }, []);
  return revision;
}
