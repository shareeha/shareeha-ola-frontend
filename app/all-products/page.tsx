import { getCatalogGrid } from "../lib/catalogGrid";
import AllProductsClient from "./AllProductsClient";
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

export const revalidate = 604800;

export default async function AllProductsPage({ searchParams }: {
  searchParams: Promise<{ brand?: string; page?: string }>;
}) {
  const params = await searchParams;
  const brand = typeof params.brand === "string" ? params.brand.trim().slice(0, 160) : "";
  const page = Math.min(100000, Math.max(1, parseInt(params.page || "", 10) || 1));
  const grid = await getCatalogGrid({ brand }, page);
  const { products } = grid;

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
    numberOfItems: grid.total,
    itemListElement: products.slice(0, 30).map((p, idx) => ({
      "@type": "ListItem",
      position: (grid.page - 1) * 12 + idx + 1,
      name: p.name,
      url: `${SITE_URL}/product/${p._id}`,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <AllProductsClient initial={grid} brand={brand} />
    </>
  );
}

