import StoreUpdates from "../../components/StoreUpdates";
import type { Metadata } from "next";
import { slugConfigs } from "../../lib/categoryConfig";
import { sortProducts } from "../../lib/sortProducts";
import type { Product } from "../../components/products/types";
import CategoryPageClient from "./CategoryPageClient";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.shareehapro.com";
const SITE_NAME = "الشريحه جوال";
const BACKEND =
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "https://aware-truth-production-efe58e05.up.railway.app";

export const dynamicParams = true;
export const revalidate = 86400;

export function generateStaticParams() {
  return Object.keys(slugConfigs).map((slug) => ({ slug }));
}

function filterProducts(products: Product[], slug: string): Product[] {
  const config = slugConfigs[slug];
  if (!config) return products;
  const { brand, brandKeywords, category, nameIncludes, nameExcludes } = config.filters;
  return products.filter((p) => {
    let matchBrand = true;
    if (brandKeywords && brandKeywords.length > 0) {
      const pBrand = (p.brand || "").toLowerCase();
      matchBrand = brandKeywords.some((kw) => pBrand.includes(kw.toLowerCase()));
    } else if (brand) {
      matchBrand = p.brand?.toLowerCase() === brand.toLowerCase();
    }
    const matchCategory = category ? p.category === category : true;
    const matchName = nameIncludes?.length
      ? nameIncludes.some((kw) =>
          p.name?.toLowerCase().includes(kw.toLowerCase())
        )
      : true;
    const matchExclude = nameExcludes?.length
      ? !nameExcludes.some((kw) =>
          p.name?.toLowerCase().includes(kw.toLowerCase())
        )
      : true;
    return matchBrand && matchCategory && matchName && matchExclude;
  });
}

async function getCategoryProducts(slug: string): Promise<Product[] | undefined> {
  try {
    const config = slugConfigs[slug];
    const brand = config?.filters?.brand ?? "";
    const query = brand
      ? `?brand=${encodeURIComponent(brand)}&cardOnly=true`
      : "?cardOnly=true";
    const res = await fetch(`${BACKEND}/api/products${query}`, {
      next: { revalidate: 86400, tags: ["category-products", `category-${slug}`] },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return undefined;
    const data: Product[] = await res.json();
    return sortProducts(filterProducts(data, slug));
  } catch {
    return undefined;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const config = slugConfigs[slug];

  const label = config?.label ?? slug;
  const parentLabel = config?.parentLabel ?? "";

  const title = parentLabel
    ? `${label} - ${parentLabel} | ${SITE_NAME}`
    : `${label} | ${SITE_NAME}`;

  const description = `تسوق ${label} بأفضل الأسعار من ${SITE_NAME}. ${
    parentLabel ? `ضمن قسم ${parentLabel}.` : ""
  } شحن سريع لجميع مناطق المملكة وضمان معتمد على جميع المنتجات.`;

  const canonicalUrl = `${SITE_URL}/${slug}`;

  return {
    title,
    description,
    keywords: [label, parentLabel, SITE_NAME, "شرائح اتصال", "السعودية"].filter(
      Boolean
    ),
    openGraph: {
      type: "website",
      url: canonicalUrl,
      title,
      description,
      siteName: SITE_NAME,
      locale: "ar_SA",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    alternates: {
      canonical: canonicalUrl,
    },
  };
}

export default async function CategorySlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const config = slugConfigs[slug];
  const initialProducts = await getCategoryProducts(slug);

  const label = config?.label ?? slug;
  const parentLabel = config?.parentLabel ?? "";
  const parentHref = config?.parentHref ?? "/";

  // BreadcrumbList structured data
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
      parentLabel && parentHref !== "/"
        ? {
            "@type": "ListItem",
            position: 2,
            name: parentLabel,
            item: `${SITE_URL}${parentHref}`,
          }
        : null,
      {
        "@type": "ListItem",
        position: parentLabel ? 3 : 2,
        name: label,
        item: `${SITE_URL}/${slug}`,
      },
    ].filter(Boolean),
  };

  // ItemList structured data
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: label,
    description: `عروض ${label} من متجر ${SITE_NAME}`,
    numberOfItems: initialProducts?.length ?? 0,
    itemListElement: (initialProducts ?? []).slice(0, 20).map((p, idx) => ({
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
      <CategoryPageClient slug={slug} initialProducts={initialProducts} />
    </>
  );
}
