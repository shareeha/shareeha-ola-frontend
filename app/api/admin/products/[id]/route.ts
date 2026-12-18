import { NextRequest, NextResponse } from "next/server";
import { getBackend, forwardCookies, revalidateProducts } from "../../_lib";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const res = await fetch(`${getBackend()}/api/admin/products/${id}`, forwardCookies(req, { method: "GET", cache: "no-store" }));
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const res = await fetch(
    `${getBackend()}/api/admin/products/${id}`,
    forwardCookies(req, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
  );
  const data = await res.json();
  if (res.ok) {
    revalidateProducts(id, res.headers.get("X-Product-Group-Changed") !== "0", res.headers.get("X-Catalog-Scope"));
  }
  return NextResponse.json(data, { status: res.status });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {}

  const isQuickPrice = body.originalPrice !== undefined || body.salePrice !== undefined;
  const endpoint = isQuickPrice
    ? `${getBackend()}/api/admin/products/${id}/quick-price`
    : `${getBackend()}/api/admin/products/${id}/toggle-stock`;

  const res = await fetch(
    endpoint,
    forwardCookies(req, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
  );
  const data = await res.json();
  if (res.ok) {
    revalidateProducts(id, false, res.headers.get("X-Catalog-Scope"));
  }
  return NextResponse.json(data, { status: res.status });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const res = await fetch(`${getBackend()}/api/admin/products/${id}`, forwardCookies(req, { method: "DELETE" }));
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
  if (res.ok) {
    revalidateProducts(id, true, res.headers.get("X-Catalog-Scope"));
  }
  return NextResponse.json(data, { status: res.status });
}

