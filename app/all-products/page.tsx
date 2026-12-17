import StoreUpdates from "../components/StoreUpdates";
import { Suspense } from "react";
import AllProductsClient from "./AllProductsClient";
import type { Product } from "../components/products/types";
import { sortProducts } from "../lib/sortProducts";
import type { Metadata } from "next";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.shareehapro.com";
const SITE_NAME = "الشريحه جوال";

export const metadata: Metadata = {
  title: `جميع الشرائح والمنتجات | ${SITE_NAME}`,
  description:
    "تصفح جميع شرائح الاتصال وباقات الإنترنت بأفضل الأسعار من الشريحه جوال. STC وموبايلي وزين وفيرجن وسلام.",
  alternates: {
    canonical: `${SITE_URL}/all-products`,
  },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/all-products`,
    title: `جميع الشرائح والمنتجات | ${SITE_NAME}`,
    description:
      "تصفح جميع شرائح الاتصال وباقات الإنترنت بأفضل الأسعار من الشريحه جوال.",
    siteName: SITE_NAME,
    locale: "ar_SA",
  },
};

export const revalidate = 86400;

async function getAllProducts(): Promise<Product[] | undefined> {
  const BACKEND =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "https://aware-truth-production-efe58e05.up.railway.app";
  try {
    const res = await fetch(`${BACKEND}/api/products?cardOnly=true`, {
      next: { revalidate: 86400, tags: ["products"] },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return undefined;
    const data = await res.json();
    return Array.isArray(data)
      ? data
      : Array.isArray(data?.products)
      ? data.products
      : undefined;
  } catch {
    return undefined;
  }
}

export default async function AllProductsPage() {
  const rawProducts = await getAllProducts();
  const products = sortProducts(rawProducts ?? [], false);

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
        name: "جميع المنتجات",
        item: `${SITE_URL}/all-products`,
      },
    ],
  };

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "جميع المنتجات والشرائح",
    description: "تصفح كافة شرائح الاتصال وأجهزة الراوتر والإنترنت المتاحة في الشريحه جوال",
    numberOfItems: products.length,
    itemListElement: products.slice(0, 30).map((p, idx) => ({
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
      <Suspense>
        <AllProductsClient initialProducts={rawProducts ? products : undefined} />
      </Suspense>
    </>
  );
}

