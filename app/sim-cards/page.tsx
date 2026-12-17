import StoreUpdates from "../components/StoreUpdates";
import SimCardsClient from "./SimCardsClient";
import type { Product } from "../components/products/types";
import { sortProducts } from "../lib/sortProducts";
import type { Metadata } from "next";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.shareehapro.com";
const SITE_NAME = "الشريحه جوال";

export const metadata: Metadata = {
  title: `شرائح الاتصال | ${SITE_NAME}`,
  description:
    "اختر شريحتك المناسبة من جميع شركات الاتصالات السعودية: STC وموبايلي وزين وفيرجن وسلام. تمتع باتصال سريع وتغطية قوية في كل مكان.",
  alternates: {
    canonical: `${SITE_URL}/sim-cards`,
  },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/sim-cards`,
    title: `شرائح الاتصال | ${SITE_NAME}`,
    description:
      "اختر شريحتك المناسبة من جميع شركات الاتصالات السعودية. تمتع باتصال سريع وتغطية قوية.",
    siteName: SITE_NAME,
    locale: "ar_SA",
  },
};

export const revalidate = 86400;

const BACKEND =
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "https://aware-truth-production-efe58e05.up.railway.app";

async function getSimCards(): Promise<Product[] | undefined> {
  try {
    const res = await fetch(
      `${BACKEND}/api/products?category=sim-cards&cardOnly=true`,
      {
        next: { revalidate: 86400, tags: ["sim-cards", "products"] },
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

export default async function SimCardsPage() {
  const initialProducts = await getSimCards();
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
        name: "شرائح الاتصال",
        item: `${SITE_URL}/sim-cards`,
      },
    ],
  };

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "شرائح الاتصال وباقات الإنترنت",
    description: "أفضل شرائح الاتصال وباقات الإنترنت من كافة مشغلي الاتصالات في السعودية",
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
      <SimCardsClient initialProducts={initialProducts} />
    </>
  );
}

