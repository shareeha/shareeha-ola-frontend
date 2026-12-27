import type { Metadata } from "next";
import AboutClient from "./AboutClient";
import { getCompany } from "../lib/getCompany";

export const revalidate = 2592000;

import { SITE_URL } from "@/app/lib/storefront";
const SITE_NAME = "بنده للشرائح الإلكترونية";

export const metadata: Metadata = {
  title: `من نحن | ${SITE_NAME}`,
  description:
    "تعرف على بنده للشرائح الإلكترونية - رؤيتنا ورسالتنا والخدمات المميزة التي نقدمها لعملائنا في جميع أنحاء المملكة العربية السعودية. شرائح اتصال وباقات إنترنت بأسعار مميزة وتوصيل سريع.",
  alternates: {
    canonical: `${SITE_URL}/about`,
  },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/about`,
    title: `من نحن | ${SITE_NAME}`,
    description:
      "تعرف على بنده للشرائح الإلكترونية - رؤيتنا ورسالتنا والخدمات المميزة التي نقدمها لعملائنا.",
    siteName: SITE_NAME,
    locale: "ar_SA",
  },
};

export default async function AboutPage() {
  const company = await getCompany();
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
        name: "من نحن",
        item: `${SITE_URL}/about`,
      },
    ],
  };

  const aboutJsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: `من نحن | ${SITE_NAME}`,
    description: "تعرف على بنده للشرائح الإلكترونية - أفضل متجر لشرائح الاتصال وباقات الإنترنت في المملكة العربية السعودية.",
    url: `${SITE_URL}/about`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd) }}
      />
      <AboutClient
        initialCompany={{
          phone: company.phone,
          whatsapp: company.whatsapp,
          email: company.email,
        }}
      />
    </>
  );
}

