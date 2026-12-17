import { NextRequest, NextResponse } from "next/server";
import { getBackend, forwardCookies, revalidateProducts } from "../../_lib";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const res = await fetch(
    `${getBackend()}/api/admin/products/bulk-stock`,
    forwardCookies(req, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
  );
  const data = await res.json();
  if (res.ok) {
    try {
      revalidateProducts(Array.isArray(body.ids) ? body.ids : [], false);
    } catch {}
  }
  return NextResponse.json(data, { status: res.status });
}
