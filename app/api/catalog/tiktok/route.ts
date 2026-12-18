import { NextResponse } from "next/server";
import {
  fetchProductsForCatalog,
  buildTikTokXmlFeed,
  buildTikTokCsvFeed,
  getCleanSiteUrl,
} from "@/app/lib/catalogFeed";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const format = searchParams.get("format")?.toLowerCase();

    const products = await fetchProductsForCatalog();
    const siteUrl = getCleanSiteUrl();

    if (format === "csv") {
      const csv = buildTikTokCsvFeed(products, siteUrl);
      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'inline; filename="tiktok-catalog.csv"',
          "Cache-Control": "public, max-age=0, must-revalidate",
        },
      });
    }

    const xml = buildTikTokXmlFeed(products, siteUrl);
    return new NextResponse(xml, {
      status: 200,
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, max-age=0, must-revalidate",
      },
    });
  } catch (error) {
    console.error("[TikTok Catalog Route] Error:", error);
    return new NextResponse(
      `Internal Server Error: ${error instanceof Error ? error.message : "Unknown error"}`,
      { status: 500 }
    );
  }
}
