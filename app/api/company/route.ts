import { NextRequest, NextResponse } from "next/server";
import { getBackend } from "../admin/_lib";
import { isBot2Visitor, applyBotContactOverride } from "../../lib/botContact";
import { updateCompanyBrand } from "../../lib/companyBrand";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const res = await fetch(`${getBackend()}/api/admin/company/public`, {
      next: { revalidate: 2592000, tags: ["company"] },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) return NextResponse.json({}, { status: res.status });
    const data = await res.json();

    const token =
      req.cookies.get("bot_target")?.value === "2"
        ? "2"
        : req.cookies.get("_sec_session")?.value ||
          req.cookies.get("_b_token")?.value ||
          req.headers.get("x-session-token") ||
          req.headers.get("x-bot-token");
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "";
    const phone = req.nextUrl.searchParams.get("phone");

    const isBot2 = isBot2Visitor({ token, ip, phone });
    const result = applyBotContactOverride(updateCompanyBrand(data), isBot2);

    const response = NextResponse.json({ ...result, isBot2 });
    response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
    return response;
  } catch {
    return NextResponse.json({});
  }
}
