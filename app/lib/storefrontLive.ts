"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { CATALOG_REFRESH_EVENT } from "./catalogUpdates";
import type { Product } from "../components/products/types";

type PublicRecord = Product;
type Change = { version: number; removed: boolean; url: string; request?: Promise<PublicRecord> };
const changes = new Map<string, Change>();
const listeners = new Map<string, Set<() => void>>();
let connected = false;
let liveOrigin = "";

// Public catalog reads can go to the same Express origin as the live stream.
// Keep the existing same-origin proxy for offline streams and CORS failures.
export async function fetchCatalog(query: string, signal: AbortSignal) {
  const path = "/api/products?" + query;
  if (connected && liveOrigin) {
    try {
      const response = await fetch(liveOrigin + path, {
        credentials: "omit", cache: "no-store", signal,
      });
      if (response.ok || response.status < 500) return response;
    } catch (error) {
      if (signal.aborted) throw error;
    }
  }
  return fetch(path, { cache: "no-store", signal });
}

export function fetchHomeSections(signal: AbortSignal, section: "home-sections" | "featured" = "home-sections") {
  if (!liveOrigin) return;
  return fetch(liveOrigin + "/api/products/" + section + "?fresh=1", {
    credentials: "omit", cache: "no-store", signal,
  });
}

export function hasLiveStream() {
  return connected;
}

function publish(key: string, version: number, removed: boolean, url: string) {
  if (!Number.isSafeInteger(version) || version <= 0) return;
  const previous = changes.get(key);
  if (previous && (previous.version > version ||
      (previous.version === version && (previous.removed || previous.request)))) return;
  changes.delete(key);
  changes.set(key, { version, removed, url });
  if (changes.size > 128) {
    const oldest = changes.keys().next().value;
    if (oldest !== undefined) changes.delete(oldest);
  }
  listeners.get(key)?.forEach((notify) => notify());
}

export function connectStorefront(origin: string, onCompany?: (revision: number) => void) {
  // Never hold open a Next/Netlify function or send authentication cookies.
  if (!origin || origin === location.origin || typeof EventSource === "undefined") return;
  let stream: EventSource | undefined;
  let catalog: number | undefined;
  let dirty = false;
  let timer: number | undefined;
  const schedule = () => {
    window.clearTimeout(timer);
    if (!dirty || document.hidden) return;
    timer = window.setTimeout(() => {
      if (document.hidden) return;
      dirty = false;
      window.dispatchEvent(new Event(CATALOG_REFRESH_EVENT));
    }, 180);
  };
  const close = () => {
    connected = false;
    window.clearTimeout(timer);
    stream?.close();
    stream = undefined;
  };
  const sync = () => {
    if (document.hidden) { close(); return; }
    if (stream) return;
    let source: EventSource;
    try {
      source = new EventSource(origin + "/api/products/storefront-events", { withCredentials: false });
    } catch { return; }
    liveOrigin = origin;
    schedule();
    stream = source;
    source.onerror = () => { if (stream === source) connected = false; };
    source.onmessage = (event) => {
      if (source !== stream) return;
      try {
        const data = JSON.parse(event.data);
        if (!data || typeof data !== "object") return;
        connected = true;
        // The first snapshot seeds the revision without fetching the entire list.
        // Later snapshots cover edits missed while this tab was hidden.
        if (Number.isSafeInteger(data.catalog) && data.catalog >= 0) {
          if (catalog !== undefined && catalog !== data.catalog) dirty = true;
          catalog = data.catalog;
          if (dirty) schedule();
        }
        if (Number.isSafeInteger(data.company) && data.company > 0) onCompany?.(data.company);
        for (const [id, version, removed] of data.products ?? []) {
          if (typeof id === "string" && /^[a-f0-9]{24}$/i.test(id)) {
            publish(id, version, removed === true, origin + "/api/products/" + id);
          }
        }
      } catch { /* Ignore incomplete events. */ }
    };
  };
  sync();
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("pagehide", close);
  window.addEventListener("pageshow", sync);
  return () => {
    close();
    liveOrigin = "";
    document.removeEventListener("visibilitychange", sync);
    window.removeEventListener("pagehide", close);
    window.removeEventListener("pageshow", sync);
  };
}

function loadPublic(key: string, change: Change) {
  if (!change.request) {
    const read = () => fetch(change.url + "?rev=" + change.version, {
      credentials: "omit",
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    }).then(async (response) => {
      if (!response.ok) throw new Error("Storefront update unavailable");
      const data = await response.json();
      if (!data || typeof data !== "object" || Array.isArray(data) ||
          data._id !== key) throw new Error("Invalid storefront update");
      return data;
    });
    // Retry a transient failure once, shared by all instances of this item.
    change.request = read().catch(async (err) => {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      if (changes.get(key) !== change || !listeners.has(key) || document.hidden) throw err;
      return read();
    }).catch((err) => {
      change.request = undefined;
      throw err;
    });
  }
  return change.request;
}

function useLiveRecord<T extends PublicRecord>(key: string, initial: T | null): T | null {
  const subscribe = useCallback((notify: () => void) => {
    let group = listeners.get(key);
    if (!group) { group = new Set(); listeners.set(key, group); }
    group.add(notify);
    return () => {
      group.delete(notify);
      if (!group.size) listeners.delete(key);
    };
  }, [key]);
  const change = useSyncExternalStore(
    subscribe,
    () => changes.get(key),
    () => undefined
  );
  const [latest, setLatest] = useState<{ key: string; version: number; data: T }>();
  const initialTime = Date.parse(initial?.updatedAt ?? "") || 0;
  const current = latest?.key === key && latest.version > initialTime ? latest : undefined;
  const version = current?.version ?? initialTime;
  useEffect(() => {
    if (!change || change.removed || change.version <= version) return;
    let active = true;
    loadPublic(key, change).then((data) => {
      if (active && changes.get(key) === change) {
        setLatest({ key, version: Math.max(change.version, Date.parse(data.updatedAt ?? "") || 0), data: data as T });
      }
    }).catch(() => { /* Retain the last good result if the backend is unavailable. */ });
    return () => { active = false; };
  }, [change, key, version]);
  if (change?.removed && change.version >= version) return null;
  return current?.data ?? initial;
}

export function useLiveProduct(product: Product | null) {
  return useLiveRecord(product?._id ?? "", product);
}
