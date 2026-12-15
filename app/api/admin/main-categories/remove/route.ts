import { NextRequest, NextResponse } from "next/server";
import { getBackend, forwardCookies, revalidateProducts } from "../../_lib";

export async function DELETE(req: NextRequest) {
  const body = await req.json();
  const res = await fetch(`${getBackend()}/api/admin/main-categories/remove`, forwardCookies(req, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }));
  if (res.ok) {
    try {
      revalidateProducts();
    } catch {}
  }
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
