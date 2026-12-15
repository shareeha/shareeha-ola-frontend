/**
 * TikTok Catalog Feed Generator
 * Generates official TikTok-compatible XML (RSS 2.0 / Google Shopping schema)
 * and CSV feeds for dynamic ads, retargeting, and TikTok Shop sync.
 */

export interface FeedProduct {
  _id: string;
  name: string;
  brief?: string;
  description?: string;
  originalPrice?: number;
  salePrice?: number;
  price?: number;
  image?: string;
  images?: string[];
  category?: string;
  subCategory?: string;
  brand?: string;
  inStock?: boolean;
  warrantyYears?: number;
}

const DEFAULT_SITE_URL = "https://www.alshariihaaloula.com";
const DEFAULT_BRAND = "الشريحه جوال";
const DEFAULT_CURRENCY = "SAR";

/**
 * Returns clean single site URL without commas or trailing slashes
 */
export function getCleanSiteUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL;
  if (!envUrl) return DEFAULT_SITE_URL;

  // Split comma-separated URLs and pick the first valid HTTPS/HTTP URL
  const candidates = envUrl
    .split(",")
    .map((u) => u.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  // Prefer https if available
  const httpsUrl = candidates.find((u) => u.startsWith("https://"));
  if (httpsUrl) return httpsUrl;

  const httpUrl = candidates.find((u) => u.startsWith("http://"));
  if (httpUrl) return httpUrl;

  return DEFAULT_SITE_URL;
}

/**
 * Returns backend API base URL
 */
export function getBackendUrl(): string {
  const envBackend =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "https://sha-ola-backend.onrender.com";

  return envBackend.split(",")[0].trim().replace(/\/+$/, "");
}

/**
 * Fetches all products from the backend with fallback resilience
 */
export async function fetchProductsForCatalog(): Promise<FeedProduct[]> {
  const backend = getBackendUrl();
  const url = `${backend}/api/products?limit=1000`;

  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      next: { revalidate: 3600, tags: ["products"] },
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      console.error(`[Catalog Feed] Backend responded with status: ${res.status}`);
      return [];
    }

    const data = await res.json();
    let rawList: unknown[] = [];

    if (Array.isArray(data)) {
      rawList = data;
    } else if (data && typeof data === "object") {
      const obj = data as Record<string, unknown>;
      if (Array.isArray(obj.products)) rawList = obj.products;
      else if (Array.isArray(obj.data)) rawList = obj.data;
    }

    return rawList
      .filter((p): p is FeedProduct => Boolean(p && typeof p === "object" && "_id" in p && "name" in p))
      .map((p) => ({
        _id: String(p._id),
        name: String(p.name || ""),
        brief: p.brief ? String(p.brief) : undefined,
        description: p.description ? String(p.description) : undefined,
        originalPrice: Number(p.originalPrice) || 0,
        salePrice: p.salePrice ? Number(p.salePrice) : undefined,
        price: p.price ? Number(p.price) : undefined,
        image: p.image ? String(p.image) : undefined,
        images: Array.isArray(p.images) ? p.images.map(String) : [],
        category: p.category ? String(p.category) : undefined,
        subCategory: p.subCategory ? String(p.subCategory) : undefined,
        brand: p.brand ? String(p.brand) : undefined,
        inStock: p.inStock !== false,
        warrantyYears: p.warrantyYears ? Number(p.warrantyYears) : undefined,
      }));
  } catch (err) {
    console.error("[Catalog Feed] Error fetching products:", err);
    return [];
  }
}

function stripHtml(input?: string): string {
  if (!input) return "";
  return input
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function sanitizeXmlText(text: string): string {
  return text.replace(/[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, "");
}

function escapeXmlText(text: string): string {
  return sanitizeXmlText(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeXmlCdata(text: string): string {
  if (!text) return "";
  return sanitizeXmlText(text).replace(/]]>/g, "]]]]><![CDATA[>");
}

const CATALOG_IMAGE_REPLACEMENTS: Readonly<Record<string, string>> = {
  "https://res.cloudinary.com/ngfemipv/image/upload/v1795639965/products/rvwwhqyax9vdkb3blqxc.webp":
    "https://res.cloudinary.com/ngfemipv/image/upload/v1796418034/rvwwhqyax9vdkb3blqxc.webp",
  "https://res.cloudinary.com/ngfemipv/image/upload/v1795639970/products/ua9wgsdagfmvbsei6gmr.webp":
    "https://res.cloudinary.com/ngfemipv/image/upload/v1796418096/ua9wgsdagfmvbsei6gmr.webp",
  "https://res.cloudinary.com/ngfemipv/image/upload/v1795639986/products/yfatqghfisw9pzscn6hx.webp":
    "https://res.cloudinary.com/ngfemipv/image/upload/v1796418131/yfatqghfisw9pzscn6hx.webp",
};

function resolveCatalogImageUrl(image: string, siteUrl: string): string {
  const url = /^https?:\/\//.test(image) ? image : `${siteUrl}${image.startsWith("/") ? "" : "/"}${image}`;
  return CATALOG_IMAGE_REPLACEMENTS[url] ?? url;
}

function escapeCsvField(field: unknown): string {
  if (field === null || field === undefined) return '""';
  const str = String(field).replace(/"/g, '""').replace(/[\r\n]+/g, " ");
  return `"${str}"`;
}

/**
 * Builds the official XML feed (Google Merchant / RSS 2.0 namespace)
 * Matches TikTok Pixel `content_id: String(product._id)` and `currency: "SAR"`
 */
export function buildTikTokXmlFeed(products: FeedProduct[], siteUrl: string = getCleanSiteUrl()): string {
  const itemsXml = products
    .map((product) => {
      const id = String(product._id);
      const title = stripHtml(product.name) || "منتج";
      const description =
        stripHtml(product.description) ||
        stripHtml(product.brief) ||
        title;

      const productUrl = `${siteUrl}/product/${id}`;

      // Pick image & ensure absolute URL
      const imageUrl = resolveCatalogImageUrl(product.image || product.images?.[0] || "/icon.png", siteUrl);

      // Calculate prices - always use the final effective price after discount (سعر البيع الفعلي)
      const origPrice = Number(product.originalPrice) || Number(product.price) || 0;
      const salePrice = Number(product.salePrice);
      const hasDiscount = salePrice > 0 && salePrice < origPrice;

      // When there is a discount, the product's actual price must be the discounted price (e.g. 1999 SAR)
      const currentPrice = hasDiscount ? salePrice : (salePrice > 0 ? salePrice : origPrice);
      const basePriceFormatted = `${currentPrice.toFixed(2)} ${DEFAULT_CURRENCY}`;

      const brand = stripHtml(product.brand) || DEFAULT_BRAND;
      const availability = product.inStock === false ? "out of stock" : "in stock";
      const productType = [product.category, product.subCategory].filter(Boolean).map(stripHtml).join(" > ");

      // Additional images
      const additionalImages = (product.images || [])
        .filter(Boolean)
        .map((image) => resolveCatalogImageUrl(image, siteUrl))
        .filter((image) => image !== imageUrl)
        .slice(0, 5)
        .map((image) => `      <g:additional_image_link>${escapeXmlText(image)}</g:additional_image_link>`)
        .join("\n");

      return `    <item>
      <g:id>${escapeXmlText(id)}</g:id>
      <g:title><![CDATA[${escapeXmlCdata(title)}]]></g:title>
      <g:description><![CDATA[${escapeXmlCdata(description.slice(0, 4900))}]]></g:description>
      <g:link>${escapeXmlText(productUrl)}</g:link>
      <g:image_link>${escapeXmlText(imageUrl)}</g:image_link>
${additionalImages ? `${additionalImages}\n` : ""}      <g:brand><![CDATA[${escapeXmlCdata(brand)}]]></g:brand>
      <g:condition>new</g:condition>
      <g:availability>${availability}</g:availability>
      <g:price>${basePriceFormatted}</g:price>
${productType ? `      <g:product_type><![CDATA[${escapeXmlCdata(productType)}]]></g:product_type>\n` : ""}      <g:google_product_category>536</g:google_product_category>
      <g:item_group_id>${escapeXmlText(id)}</g:item_group_id>
    </item>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title><![CDATA[الشريحه جوال - خلاصة منتجات تيك توك]]></title>
    <link>${escapeXmlText(siteUrl)}</link>
    <description><![CDATA[خلاصة المنتجات الرسمية المخصصة لكتالوج وإعلانات تيك توك]]></description>
${itemsXml}
  </channel>
</rss>`;
}

/**
 * Builds CSV catalog feed if needed
 */
export function buildTikTokCsvFeed(products: FeedProduct[], siteUrl: string = getCleanSiteUrl()): string {
  const headers = [
    "id",
    "title",
    "description",
    "availability",
    "condition",
    "price",
    "sale_price",
    "link",
    "image_link",
    "brand",
    "product_type",
    "google_product_category",
  ];

  const rows = products.map((product) => {
    const id = String(product._id);
    const title = stripHtml(product.name) || "منتج";
    const description =
      stripHtml(product.description) ||
      stripHtml(product.brief) ||
      title;

    const productUrl = `${siteUrl}/product/${id}`;
    const imageUrl = resolveCatalogImageUrl(product.image || product.images?.[0] || "/icon.png", siteUrl);

    const origPrice = Number(product.originalPrice) || Number(product.price) || 0;
    const salePrice = Number(product.salePrice);
    const hasDiscount = salePrice > 0 && salePrice < origPrice;

    const currentPrice = hasDiscount ? salePrice : (salePrice > 0 ? salePrice : origPrice);
    const basePriceFormatted = `${currentPrice.toFixed(2)} ${DEFAULT_CURRENCY}`;
    const salePriceFormatted = "";

    const brand = stripHtml(product.brand) || DEFAULT_BRAND;
    const availability = product.inStock === false ? "out of stock" : "in stock";
    const productType = [product.category, product.subCategory].filter(Boolean).map(stripHtml).join(" > ");

    return [
      escapeCsvField(id),
      escapeCsvField(title),
      escapeCsvField(description),
      escapeCsvField(availability),
      escapeCsvField("new"),
      escapeCsvField(basePriceFormatted),
      escapeCsvField(salePriceFormatted),
      escapeCsvField(productUrl),
      escapeCsvField(imageUrl),
      escapeCsvField(brand),
      escapeCsvField(productType),
      escapeCsvField("536"),
    ].join(",");
  });

  return [headers.join(","), ...rows].join("\n");
}
