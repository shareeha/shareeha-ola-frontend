import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { getBackend, forwardCookies } from "../_lib";

export async function GET(req: NextRequest) {
  const res = await fetch(`${getBackend()}/api/admin/main-categories`, forwardCookies(req, {
    cache: "no-store",
  }));
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const res = await fetch(`${getBackend()}/api/admin/main-categories`, forwardCookies(req, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }));
  if (res.ok) {
    try {
      revalidateTag("categories");
      revalidateTag("products");
      revalidatePath("/", "page");
      revalidatePath("/", "layout");
    } catch {}
  }
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
