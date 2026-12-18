import { NextRequest, NextResponse } from "next/server";
import { getBackend } from "../../admin/_lib";

// GET /api/products/batch?ids=id1,id2,id3
export async function GET(req: NextRequest) {
  const ids = req.nextUrl.searchParams.get("ids")?.split(",").map((s) => s.trim()).filter(id => /^[a-f0-9]{24}$/i.test(id)).slice(0, 50) ?? [];
  if (ids.length === 0) return NextResponse.json([]);

  const qs = new URLSearchParams({ ids: ids.join(","), cardOnly: "true" });
  try {
    const res = await fetch(`${getBackend()}/api/products/by-ids?${qs.toString()}&fresh=1`, {
      next: { revalidate: 604800, tags: ["product-details", ...ids.map(id => "product_" + id.toLowerCase())] },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return NextResponse.json([], { status: 200 });
    const data = await res.json();
    return NextResponse.json(Array.isArray(data) ? data : [], {
      headers: {
        "Cache-Control": "public, max-age=0, must-revalidate",
      },
    });
  } catch {
    return NextResponse.json([], { status: 200 });
  }
}
