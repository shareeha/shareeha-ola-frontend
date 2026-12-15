import { NextRequest, NextResponse } from "next/server";
import { revalidateTag, revalidatePath } from "next/cache";
import { getBackend, forwardCookies } from "../../_lib";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const res = await fetch(`${getBackend()}/api/admin/reviews/admin-add`, forwardCookies(req, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }));
  try {
    revalidateTag("reviews");
    revalidatePath("/", "page");
    revalidatePath("/", "layout");
  } catch (err) {
    console.error("Revalidation error:", err);
  }
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
