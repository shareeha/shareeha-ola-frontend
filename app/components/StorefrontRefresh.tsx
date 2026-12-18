"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { COMPANY_UPDATED_EVENT, COMPANY_UPDATED_KEY } from "../lib/companyUpdates";
import { CATALOG_UPDATED_EVENT, CATALOG_UPDATED_KEY, CATALOG_REFRESH_EVENT } from "../lib/catalogUpdates";

// Same-browser notifications only. No network checks on navigation or focus.
export default function StorefrontRefresh() {
  const router = useRouter();
  useEffect(() => {
    const company = () => router.refresh();
    const catalog = () => {
      window.dispatchEvent(new Event(CATALOG_REFRESH_EVENT));
      router.refresh();
    };
    const storage = (event: StorageEvent) => {
      if (event.key === COMPANY_UPDATED_KEY) company();
      if (event.key === CATALOG_UPDATED_KEY) catalog();
    };
    window.addEventListener(COMPANY_UPDATED_EVENT, company);
    window.addEventListener(CATALOG_UPDATED_EVENT, catalog);
    window.addEventListener("storage", storage);
    return () => {
      window.removeEventListener(COMPANY_UPDATED_EVENT, company);
      window.removeEventListener(CATALOG_UPDATED_EVENT, catalog);
      window.removeEventListener("storage", storage);
    };
  }, [router]);
  return null;
}
