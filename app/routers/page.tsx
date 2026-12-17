import StoreUpdates from "../components/StoreUpdates";
import RoutersClient from "./RoutersClient";
import type { Product } from "../components/products/types";
import { sortProducts } from "../lib/sortProducts";
import type { Metadata } from "next";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.shareehapro.com";
const SITE_NAME = "الشريحه جوال";

export const metadata: Metadata = {
  title: `الراوترات وأجهزة الإنترنت | ${SITE_NAME}`,
  description:
    "تسوق أفضل الراوترات وأجهزة الإنترنت بأسرع سرعات وأقوى تغطية لمنزلك ومكتبك من الشريحه جوال.",
  alternates: {
    canonical: `${SITE_URL}/routers`,
  },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/routers`,
    title: `الراوترات وأجهزة الإنترنت | ${SITE_NAME}`,
    description:
      "تسوق أفضل الراوترات وأجهزة الإنترنت بأسرع سرعات وأقوى تغطية لمنزلك ومكتبك.",
    siteName: SITE_NAME,
    locale: "ar_SA",
  },
};

export const revalidate = 86400;

const BACKEND =
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "https://aware-truth-production-efe58e05.up.railway.app";

async function getRouters(): Promise<Product[] | undefined> {
  try {
    const res = await fetch(
      `${BACKEND}/api/products?category=routers&cardOnly=true`,
      {
        next: { revalidate: 86400, tags: ["routers", "products"] },
        signal: AbortSignal.timeout(3000),
      }
    );
    if (!res.ok) return undefined;
    const data = await res.json();
    const raw = Array.isArray(data)
      ? data
      : Array.isArray(data?.products)
      ? data.products
      : undefined;
    return raw ? sortProducts(raw) : undefined;
  } catch {
    return undefined;
  }
}

export default async function RoutersPage() {
  const initialProducts = await getRouters();
  const products = initialProducts ?? [];

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "الرئيسية",
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "الراوترات وأجهزة الإنترنت",
        item: `${SITE_URL}/routers`,
      },
    ],
  };

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "راوترات وأجهزة إنترنت",
    description: "أفضل راوترات وأجهزة الإنترنت المنزلي والمتنقل في السعودية",
    numberOfItems: products.length,
    itemListElement: products.slice(0, 20).map((p, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: p.name,
      url: `${SITE_URL}/product/${p._id}`,
    })),
  };

  return (
    <>
      <StoreUpdates />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <RoutersClient initialProducts={initialProducts} />
    </>
  );
}

