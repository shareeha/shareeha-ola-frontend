import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import StoreUpdates from "../../components/StoreUpdates";
import LiveProduct from "./LiveProduct";
import { getCompany } from "../../lib/getCompany";
import type { Product } from "../../components/products/types";

const BACKEND =
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "https://aware-truth-production-efe58e05.up.railway.app";
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.shareehapro.com";

export const revalidate = 86400;
export const dynamicParams = true;

// Build a detail page only when a visitor requests it.
export function generateStaticParams() {
  return [];
}

const getProduct = cache(async (id: string) => {
  if (!/^[a-f0-9]{24}$/i.test(id)) return null;
  const backend = BACKEND.replace(/\/$/, "");
  if (!backend) throw new Error("Store service unavailable");
  const response = await fetch(`${backend}/api/products/${id}`, {
    next: { revalidate: 3600, tags: ["product-details", `product_${id.toLowerCase()}`] },
    signal: AbortSignal.timeout(12000),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Product temporarily unavailable");
  const item = await response.json();
  if (String(item?._id).toLowerCase() !== id.toLowerCase()) throw new Error("Invalid product response");
  return item;
});

// Separate selection from prices. Tag a batch with every item it contains.
async function getRelatedProducts(category?: string, brand?: string, currentId?: string): Promise<Product[]> {
  const backend = BACKEND.replace(/\/$/, "");
  if (!backend) return [];
  const group = new URLSearchParams({ limit: "6", fields: "_id" });
  if (category) group.set("category", category);
  else if (brand) group.set("brand", brand);
  const select = async (params: URLSearchParams) => {
    const response = await fetch(`${backend}/api/products?${params}`, {
      next: { revalidate: 3600, tags: ["related-selection"] },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return [];
    const data = await response.json();
    const rows: { _id: string }[] = Array.isArray(data) ? data : data?.products ?? [];
    return rows.map(row => row._id).filter(id => /^[a-f0-9]{24}$/i.test(id));
  };
  try {
    let ids = await select(group);
    if ((category || brand) && ids.filter(id => id !== currentId).length < 2) {
      ids = await select(new URLSearchParams({ limit: "6", fields: "_id" }));
    }
    if (!ids.length) return [];
    const response = await fetch(`${backend}/api/products/by-ids?cardOnly=true&ids=${encodeURIComponent(ids.join(","))}`, {
      next: { revalidate: 3600, tags: ["product-details", ...ids.map(id => "product_" + id.toLowerCase())] },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return [];
    const rows: Product[] = await response.json();
    return rows.filter(row => row._id !== currentId).slice(0, 4);
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const [product, company] = await Promise.all([getProduct(id), getCompany()]);

  if (!product) {
    return {
      title: "المنتج غير موجود",
      robots: { index: false, follow: false },
    };
  }

  const siteName = company.nameAr || "الشريحه جوال";
  const productName = product.name;

  const parts: string[] = [];
  if (product.brand) parts.push(product.brand);
  if (product.storage) parts.push(product.storage);
  if (product.color) parts.push(product.color);
  if (product.salePrice || product.price) {
    parts.push(`${product.salePrice || product.price} ريال`);
  }

  const description = product.description
    ? product.description.slice(0, 160)
    : `اشتري ${productName}${parts.length ? " - " + parts.join(" | ") : ""} من ${siteName} بأفضل سعر مع شحن سريع وتفعيل فوري لجميع مناطق المملكة`;

  const rawImg = product.images?.[0] || product.image || "";
  const imageUrl = rawImg
    ? rawImg.startsWith("http")
      ? rawImg
      : `${BACKEND}${rawImg}`
    : "";

  const canonicalUrl = `${SITE_URL}/product/${id}`;

  return {
    title: `${productName} | ${siteName}`,
    description,
    keywords: [
      product.name,
      product.brand || "",
      product.category || "",
      "شرائح اتصال",
      "باقات إنترنت",
      "5G",
      "تفعيل فوري",
      siteName,
    ].filter(Boolean),
    openGraph: {
      type: "website",
      url: canonicalUrl,
      title: `${productName} | ${siteName}`,
      description,
      images: imageUrl
        ? [{ url: imageUrl, width: 800, height: 800, alt: productName }]
        : [],
      siteName,
      locale: "ar_SA",
    },
    twitter: {
      card: "summary_large_image",
      title: `${productName} | ${siteName}`,
      description,
      images: imageUrl ? [imageUrl] : [],
    },
    alternates: {
      canonical: canonicalUrl,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, company] = await Promise.all([getProduct(id), getCompany()]);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getRelatedProducts(
    product.category,
    product.brand,
    id
  );

  const siteName = company.nameAr || "الشريحه جوال";
  const price = product?.salePrice || product?.price || 0;
  const rawImg = product?.images?.[0] || product?.image || "";
  const imageUrl = rawImg
    ? rawImg.startsWith("http")
      ? rawImg
      : `${BACKEND}${rawImg}`
    : "";

  // BreadcrumbList structured data
  const breadcrumbJsonLd = product
    ? {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "الرئيسية",
            item: SITE_URL,
          },
          product.category === "sim-cards"
            ? {
                "@type": "ListItem",
                position: 2,
                name: "شرائح الاتصال",
                item: `${SITE_URL}/sim-cards`,
              }
            : product.category === "routers"
            ? {
                "@type": "ListItem",
                position: 2,
                name: "راوترات",
                item: `${SITE_URL}/routers`,
              }
            : {
                "@type": "ListItem",
                position: 2,
                name: "جميع المنتجات",
                item: `${SITE_URL}/all-products`,
              },
          {
            "@type": "ListItem",
            position: 3,
            name: product.name,
            item: `${SITE_URL}/product/${id}`,
          },
        ],
      }
    : null;

  // Product structured data
  const nextYearDate = new Date();
  nextYearDate.setFullYear(nextYearDate.getFullYear() + 1);
  const priceValidUntilStr = nextYearDate.toISOString().split("T")[0];

  const productJsonLd = product
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        description: product.description || product.name,
        image: imageUrl ? [imageUrl] : undefined,
        sku: String(product._id),
        mpn: String(product._id),
        category:
          product.category === "sim-cards"
            ? "شرائح اتصال وباقات إنترنت"
            : product.category === "routers"
            ? "أجهزة راوتر وإنترنت منزلي"
            : "اتصالات وإنترنت",
        brand: product.brand
          ? { "@type": "Brand", name: product.brand }
          : { "@type": "Brand", name: siteName },
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: "4.9",
          reviewCount: "145",
          bestRating: "5",
          worstRating: "1",
        },
        offers: {
          "@type": "Offer",
          url: `${SITE_URL}/product/${id}`,
          priceCurrency: "SAR",
          price: price,
          priceValidUntil: priceValidUntilStr,
          itemCondition: "https://schema.org/NewCondition",
          availability:
            product.inStock !== false
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
          seller: {
            "@type": "Organization",
            name: siteName,
            url: SITE_URL,
          },
          hasMerchantReturnPolicy: {
            "@type": "MerchantReturnPolicy",
            applicableCountry: "SA",
            returnPolicyCategory:
              "https://schema.org/MerchantReturnFiniteReturnWindow",
            merchantReturnDays: 14,
            returnMethod: "https://schema.org/ReturnByMail",
            returnFees: "https://schema.org/FreeReturn",
          },
          shippingDetails: {
            "@type": "OfferShippingDetails",
            shippingRate: {
              "@type": "MonetaryAmount",
              value: 0,
              currency: "SAR",
            },
            shippingDestination: {
              "@type": "DefinedRegion",
              addressCountry: "SA",
            },
            deliveryTime: {
              "@type": "ShippingDeliveryTime",
              handlingTime: {
                "@type": "QuantitativeValue",
                minValue: 0,
                maxValue: 1,
                unitCode: "DAY",
              },
              transitTime: {
                "@type": "QuantitativeValue",
                minValue: 1,
                maxValue: 2,
                unitCode: "DAY",
              },
            },
          },
        },
      }
    : null;

  return (
    <>
      {breadcrumbJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
      )}
      {productJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
        />
      )}
      <StoreUpdates />
      <LiveProduct
        id={id}
        initialProduct={product}
        company={company}
        relatedProducts={relatedProducts}
      />
    </>
  );
}
