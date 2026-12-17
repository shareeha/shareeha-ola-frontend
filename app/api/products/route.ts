import { NextRequest, NextResponse } from "next/server";
import { getBackend } from "../admin/_lib";

const FALLBACK_BACKEND = "https://aware-truth-production-efe58e05.up.railway.app";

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
  if (q) params.set("q", q);
  if (brand) params.set("brand", brand);
  if (category) params.set("category", category);
  if (limit) params.set("limit", limit);
  if (cardOnly) params.set("cardOnly", cardOnly);
  if (fields) params.set("fields", fields);
  if (sort) params.set("sort", sort);

  const primaryUrl = `${getBackend()}/api/products?${params.toString()}`;
  const fresh = Boolean(q) || searchParams.get("fresh") === "1" || params.toString().length > 320;
  const fetchInit: RequestInit = fresh
    ? { method: "GET", cache: "no-store" }
    : { method: "GET", next: { revalidate: 300, tags: ["products"] } };
  const timeout = AbortSignal.timeout(12000);
  fetchInit.signal = fresh && req.signal && AbortSignal.any
    ? AbortSignal.any([req.signal, timeout])
    : timeout;
  fetchInit.headers = { "X-Catalog-Stream": "1" };
  const urls = [primaryUrl];
  if (getBackend() !== FALLBACK_BACKEND) {
    urls.push(FALLBACK_BACKEND + "/api/products?" + params);
  }

  let res: Response | null = null;
  for (const url of urls) {
    if (fetchInit.signal.aborted) break;
    try {
      res = await fetch(url, fetchInit);
      if (res.ok) break;
      await res.body?.cancel().catch(() => {});
    } catch {
      // Retry only the configured fallback within the original deadline.
    }
  }

  if (!res?.ok) {
    return NextResponse.json([], {
      status: fresh ? 502 : 200,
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
