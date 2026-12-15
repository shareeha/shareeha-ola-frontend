import { NextResponse } from "next/server";
import {
  fetchProductsForCatalog,
  buildTikTokXmlFeed,
  getCleanSiteUrl,
} from "@/app/lib/catalogFeed";

export const dynamic = "force-dynamic";
export const revalidate = 3600; // Cache for 1 hour

export async function GET() {
  try {
    const products = await fetchProductsForCatalog();
    const siteUrl = getCleanSiteUrl();
    const xml = buildTikTokXmlFeed(products, siteUrl);

    return new NextResponse(xml, {
      status: 200,
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Content-Disposition": 'inline; filename="tiktok-catalog.xml"',
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200",
      },
    });
  } catch (error) {
    console.error("[TikTok Catalog XML] Error:", error);
    return new NextResponse(
      `Internal Server Error: ${error instanceof Error ? error.message : "Unknown error"}`,
      { status: 500 }
    );
  }
}
