import { NextRequest, NextResponse } from "next/server";

const ALLOWED_HOSTS = new Set([
  "res.cloudinary.com",
  "cloudinary.com",
  "i.ibb.co",
  "ibb.co",
]);

export async function GET(req: NextRequest) {
  const rawUrl = req.nextUrl.searchParams.get("url");
  if (!rawUrl) return new NextResponse("missing url", { status: 400 });

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawUrl);
  } catch {
    return new NextResponse("invalid url", { status: 400 });
  }

  // Only allow HTTP/HTTPS
  if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
    return new NextResponse("forbidden protocol", { status: 403 });
  }

  // Domain whitelist check to prevent SSRF
  const hostname = parsedUrl.hostname.toLowerCase();
  const isAllowed = Array.from(ALLOWED_HOSTS).some(
    (allowed) => hostname === allowed || hostname.endsWith("." + allowed)
  );

  if (!isAllowed) {
    return new NextResponse("forbidden domain", { status: 403 });
  }

  const fetchUrl = rawUrl
    .replace("/image/upload/", "/raw/upload/")
    .replace(/\/fl_attachment:[^/]+\//, "/");

  try {
    const res = await fetch(fetchUrl, { cache: "no-store", signal: req.signal });
    if (!res.ok) {
      await res.body?.cancel().catch(() => {});
      return new NextResponse("failed to fetch upstream", { status: res.status });
    }

    const contentType = res.headers.get("content-type") || "application/pdf";

    return new NextResponse(res.body, {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": "inline",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch {
    return new NextResponse("upstream error", { status: 502 });
  }
}
