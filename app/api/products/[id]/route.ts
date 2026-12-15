import { NextRequest, NextResponse } from "next/server";
import { getBackend, forwardCookies, revalidateProducts } from "../../admin/_lib";

// GET /api/products/:id (public - read product detail)
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const res = await fetch(`${getBackend()}/api/products/${id}`, {
    method: "GET",
    next: { revalidate: 300, tags: ["products", `product_${id}`] },
  });
  const data = await res.json();
  return NextResponse.json(data, {
    status: res.status,
    headers: {
      "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=60",
    },
  });
}

// DELETE /api/products/:id (admin only - should go through /api/admin/products/:id)
// This is kept for backward compatibility but should be protected by admin middleware in backend
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const res = await fetch(`${getBackend()}/api/admin/products/${id}`, forwardCookies(req, { method: "DELETE" }));
  const data = await res.json();
  if (res.ok) {
    try {
      revalidateProducts(id);
    } catch {}
  }
  return NextResponse.json(data, { status: res.status });
}
