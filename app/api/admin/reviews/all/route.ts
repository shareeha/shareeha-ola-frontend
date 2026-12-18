import { NextRequest, NextResponse } from "next/server";
import { getBackend, forwardCookies } from "../../_lib";

export async function GET(req: NextRequest) {
  const params = new URLSearchParams();
  for (const key of ["page", "limit", "q"]) {
    const value = req.nextUrl.searchParams.get(key);
    if (value) params.set(key, value);
  }
  const res = await fetch(`${getBackend()}/api/admin/reviews/all?${params}`, forwardCookies(req, {
    cache: "no-store",
  }));
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
