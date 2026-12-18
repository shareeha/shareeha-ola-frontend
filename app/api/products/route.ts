import { NextRequest, NextResponse } from "next/server";
import { getBackend } from "../admin/_lib";


export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const q = searchParams.get("q") || "";
  const brand = searchParams.get("brand") || "";
  const category = searchParams.get("category") || "";
  const limit = searchParams.get("limit") || "";
  const cardOnly = searchParams.get("cardOnly") || "";
  const fields = searchParams.get("fields") || "";
  const sort = searchParams.get("sort") || "";
  const params = new URLSearchParams();
  if (searchParams.get("view") === "grid") {
    params.set("view", "grid");
    params.set("page", String(Math.min(100000, Math.max(1, parseInt(searchParams.get("page") || "", 10) || 1))));
  }
  if (searchParams.get("view") === "search") {
    params.set("view", "search");
    params.set("offset", String(Math.max(0, parseInt(searchParams.get("offset") || "", 10) || 0)));
  }
  if (q) params.set("q", q);
  if (brand) params.set("brand", brand);
  if (category) params.set("category", category);
  if (limit) params.set("limit", limit);
  if (cardOnly) params.set("cardOnly", cardOnly);
  if (fields) params.set("fields", fields);
  if (sort) params.set("sort", sort);

  const primaryUrl = `${getBackend()}/api/products?${params.toString()}&fresh=1`;
  const fresh = Boolean(q) || searchParams.get("fresh") === "1" || params.toString().length > 320;
  const fetchInit: RequestInit = fresh
    ? { method: "GET", cache: "no-store" }
    : { method: "GET", next: { revalidate: 604800, tags: category === "routers" ? ["routers"] : ["products"] } };
  const timeout = AbortSignal.timeout(12000);
  fetchInit.signal = fresh && req.signal && AbortSignal.any
    ? AbortSignal.any([req.signal, timeout])
    : timeout;
  fetchInit.headers = { "X-Catalog-Stream": "1" };
  // Do not mix another deployment's catalog into this store's cache.
  const res = await fetch(primaryUrl, fetchInit).catch(() => null);
  if (!res?.ok) {
    await res?.body?.cancel().catch(() => {});
    return NextResponse.json({ error: "Catalog unavailable" }, {
      status: 502,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const headers = {
    "Cache-Control": fresh ? "no-store" : "public, max-age=0, must-revalidate",
    "Content-Type": "application/json",
  };
  // Older backends still use the original JSON validation path.
  if (res.headers.get("X-Catalog-JSON") === "1" && res.body) {
    return new NextResponse(res.body, { status: res.status, headers });
  }
  return NextResponse.json(await res.json(), { status: res.status, headers });
}
