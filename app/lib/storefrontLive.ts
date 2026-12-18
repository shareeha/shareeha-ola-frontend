"use client";

// The Next route owns the tagged data cache and bypasses it for searches.
export function fetchCatalog(query: string, signal: AbortSignal) {
  return fetch("/api/products?" + query, { cache: "no-store", signal });
}
