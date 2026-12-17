"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { COMPANY_UPDATED_EVENT, COMPANY_UPDATED_KEY } from "../lib/companyUpdates";
import { connectStorefront, hasLiveStream } from "../lib/storefrontLive";
import { slugConfigs } from "../lib/categoryConfig";
import { CATALOG_UPDATED_EVENT, CATALOG_UPDATED_KEY, CATALOG_REFRESH_EVENT } from "../lib/catalogUpdates";

export default function StorefrontRefresh({ origin, companyTime }: { origin: string; companyTime: number }) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    let seen = companyTime;
    let pending = false;
    let timer: number | undefined;
    const schedule = () => {
      pending = true;
      window.clearTimeout(timer);
      if (document.hidden) return;
      // Allow the successful write to expire the Next company tag before re-rendering.
      timer = window.setTimeout(() => {
        if (document.hidden) return;
        pending = false;
        router.refresh();
      }, 750);
    };
    const disconnect = connectStorefront(origin, revision => {
      if (revision <= seen) return;
      seen = revision;
      schedule();
    });
    const fallback = () => { if (!hasLiveStream()) schedule(); };
    const storage = (event: StorageEvent) => { if (event.key === COMPANY_UPDATED_KEY) fallback(); };
    const visible = () => { if (pending && !document.hidden) schedule(); };
    window.addEventListener(COMPANY_UPDATED_EVENT, fallback);
    window.addEventListener("storage", storage);
    document.addEventListener("visibilitychange", visible);
    return () => {
      disconnect?.();
      window.clearTimeout(timer);
      window.removeEventListener(COMPANY_UPDATED_EVENT, fallback);
      window.removeEventListener("storage", storage);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [companyTime, origin, router]);
  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    let pending = false;
    let timer: number | undefined;
    const flush = () => {
      if (!pending || document.hidden) return;
      pending = false;
      if (hasLiveStream()) return;
      if (pathname === "/search" || pathname === "/sim-cards" || pathname === "/routers" || pathname === "/all-products" ||
          Object.prototype.hasOwnProperty.call(slugConfigs, pathname.slice(1))) {
        window.dispatchEvent(new Event(CATALOG_REFRESH_EVENT));
      } else {
        router.refresh();
      }
    };
    const refresh = () => {
      if (hasLiveStream()) return;
      pending = true;
      window.clearTimeout(timer);
      if (!document.hidden) timer = window.setTimeout(flush, 180);
    };
    const visible = () => { if (pending && !document.hidden) refresh(); };
    document.addEventListener("visibilitychange", visible);
    const storage = (event: StorageEvent) => { if (event.key === CATALOG_UPDATED_KEY) refresh(); };
    window.addEventListener(CATALOG_UPDATED_EVENT, refresh);
    window.addEventListener("storage", storage);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", visible);
      window.removeEventListener(CATALOG_UPDATED_EVENT, refresh);
      window.removeEventListener("storage", storage);
    };
  }, [pathname, router]);
  return null;
}
