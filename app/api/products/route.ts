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
  const fetchInit: RequestInit = q
    ? { method: "GET", cache: "no-store" }
    : { method: "GET", next: { revalidate: 300, tags: ["products"] } };
  let res: Response | null = null;

  try {
    res = await fetch(primaryUrl, fetchInit);
    if (!res.ok && getBackend() !== FALLBACK_BACKEND) {
      res = await fetch(`${FALLBACK_BACKEND}/api/products?${params.toString()}`, fetchInit);
    }
  } catch {
    if (getBackend() !== FALLBACK_BACKEND) {
      try {
        res = await fetch(`${FALLBACK_BACKEND}/api/products?${params.toString()}`, fetchInit);
      } catch {
        // Both failed
      }
    }
  }

  if (!res || !res.ok) {
    return NextResponse.json([], {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const data = await res.json();
  return NextResponse.json(data, {
    status: res.status,
    headers: q
      ? { "Cache-Control": "no-store" }
      : { "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=60" },
  });
}
