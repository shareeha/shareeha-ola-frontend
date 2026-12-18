import { NextResponse } from "next/server";
import { getBackend } from "../../admin/_lib";

export const dynamic = "force-static";
export const revalidate = 604800;

export async function GET() {
  try {
    const res = await fetch(`${getBackend()}/api/products/featured?fresh=1`, {
      next: { revalidate: 604800, tags: ["featured"] },
      signal: AbortSignal.timeout(10000),
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) return NextResponse.json(data);
    }
  } catch { /* Allow a later retry when the origin is unavailable. */ }
  return NextResponse.json([], { status: 503, headers: { "Cache-Control": "no-store" } });
}
