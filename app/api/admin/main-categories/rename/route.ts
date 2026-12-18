import { NextRequest, NextResponse } from "next/server";
import { getBackend, forwardCookies, revalidateCategoryProducts } from "../../_lib";

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const res = await fetch(`${getBackend()}/api/admin/main-categories/rename`, forwardCookies(req, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }));
  if (res.ok) revalidateCategoryProducts();
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
