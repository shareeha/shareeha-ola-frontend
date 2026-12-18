import { NextRequest, NextResponse } from "next/server";
import { getBackend, forwardCookies, revalidateReviews } from "../../_lib";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const res = await fetch(`${getBackend()}/api/admin/reviews/admin-add`, forwardCookies(req, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }));
  if (res.ok) revalidateReviews();
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
