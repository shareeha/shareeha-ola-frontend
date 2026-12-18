import { NextRequest, NextResponse } from "next/server";
import { getBackend, forwardCookies, revalidateProducts } from "../_lib";

export async function GET(req: NextRequest) {
  const params = new URLSearchParams();
  for (const key of ["page", "q", "category", "stock", "sort"]) {
    const value = req.nextUrl.searchParams.get(key);
    if (value) params.set(key, value);
  }
  const res = await fetch(`${getBackend()}/api/admin/products?${params}`, forwardCookies(req, { method: "GET", cache: "no-store" }));
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const res = await fetch(
    `${getBackend()}/api/admin/products`,
    forwardCookies(req, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
  );
  const data = await res.json();
  if (res.ok) {
    revalidateProducts(data?._id ? String(data._id) : undefined, true, res.headers.get("X-Catalog-Scope"));
  }
  return NextResponse.json(data, { status: res.status });
}
