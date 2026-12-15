import { NextRequest, NextResponse } from "next/server";
import { getBackend, forwardCookies, revalidateProducts } from "../../../_lib";

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const res = await fetch(`${getBackend()}/api/admin/sub-categories/settings/image`, forwardCookies(req, {
    method: "POST",
    body: formData,
  }));
  if (res.ok) {
    try {
      revalidateProducts();
    } catch {}
  }
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
