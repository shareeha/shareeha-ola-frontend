import { getCatalogGrid } from "../lib/catalogGrid";
import RoutersClient from "./RoutersClient";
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

export const revalidate = 604800;

export default async function RoutersPage() {
  const grid = await getCatalogGrid({ category: "routers" });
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
    numberOfItems: grid.total,
    itemListElement: products.slice(0, 20).map((p, idx) => ({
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
      <RoutersClient initial={grid} />
    </>
  );
}

