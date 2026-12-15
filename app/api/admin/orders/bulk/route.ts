import { NextRequest, NextResponse } from "next/server";
import { getBackend, forwardCookies } from "../../_lib";

async function safeJson(res: Response) {
  const text = await res.text();
  try { return JSON.parse(text); } catch { return { ok: res.ok }; }
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { action, ids, status } = body;
  const endpoint = action === "delete" ? "bulk-delete" : "bulk-status";
  const res = await fetch(`${getBackend()}/api/checkout/${endpoint}`,
    forwardCookies(req, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids, status }),
    })
  );
  return NextResponse.json(await safeJson(res), { status: res.status });
}
