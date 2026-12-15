import { NextRequest, NextResponse } from "next/server";
import { getBackend, forwardCookies, revalidateProducts } from "../_lib";

export async function GET(req: NextRequest) {
  const res = await fetch(`${getBackend()}/api/admin/products`, forwardCookies(req, { method: "GET", cache: "no-store" }));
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
    try {
      revalidateProducts(data?._id ? String(data._id) : undefined);
    } catch {}
  }
  return NextResponse.json(data, { status: res.status });
}
