import Script from "next/script";
import HeroSection from "./components/HeroSection";
import PartnersSection from "./components/PartnersSection";
import MostDemandedSection from "./components/MostDemandedSection";
import HomeCategorySections from "./components/HomeCategorySections";
import OfficialTrustSection from "./components/OfficialTrustSection";
import CustomerReviews, { Review } from "./components/CustomerReviews";
import FaqSection from "./components/FaqSection";
import OrderAndSupportSection from "./components/OrderAndSupportSection";
import { getCompany } from "./lib/getCompany";

const BACKEND =
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "https://aware-truth-production-efe58e05.up.railway.app";
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://alshariihaaloula.com";

export const revalidate = 604800;

async function getReviews(): Promise<Review[] | undefined> {
  try {
    const res = await fetch(`${BACKEND}/api/admin/reviews`, {
      next: { revalidate: 604800, tags: ["reviews"] },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return undefined;
    const data = await res.json();
    return Array.isArray(data)
      ? data
      : Array.isArray(data?.reviews)
      ? data.reviews
      : undefined;
  } catch {
    return undefined;
  }
}

export default async function Home() {
  const [c, reviews] = await Promise.all([getCompany(), getReviews()]);

  const siteName = c.nameAr || "الشريحه جوال";
  const logoUrl = c.logo
    ? c.logo.startsWith("http")
      ? c.logo
      : `${BACKEND}${c.logo}`
    : "";

  // Organization structured data
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteName,
    alternateName: c.nameEn || "alshariyaa",
    url: SITE_URL,
    logo: logoUrl || undefined,
    contactPoint: [
      c.phone
        ? {
            "@type": "ContactPoint",
            telephone: c.phone,
            contactType: "customer service",
            areaServed: "SA",
            availableLanguage: "Arabic",
          }
        : null,
      c.whatsapp
        ? {
            "@type": "ContactPoint",
            telephone: c.whatsapp,
            contactType: "sales",
            areaServed: "SA",
            availableLanguage: "Arabic",
          }
        : null,
    ].filter(Boolean),
    address: c.addressAr
      ? {
          "@type": "PostalAddress",
          addressLocality: c.addressAr,
          addressCountry: "SA",
        }
      : undefined,
    email: c.email || undefined,
    sameAs: c.website ? [c.website] : [],
  };

  // WebSite structured data with SearchAction
  const webSiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteName,
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  // FAQPage structured data for rich snippet accordions on Google
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "هل باقات الإنترنت المفتوح تخضع لسياسة الاستخدام العادل؟",
        acceptedAnswer: {
          "@type": "Answer",
          text: "نوفر باقات أعمال مفتوحة حقيقية 100% بدون سياسة الاستخدام العادل، تمنحك استهلاكاً غير محدود وأعلى سرعة تحميل مستمرة للبث والألعاب والعمل المكتبي طوال فترة الاشتراك.",
        },
      },
      {
        "@type": "Question",
        name: "ما هي المدة المستغرقة لتوصيل الشريحة؟",
        acceptedAnswer: {
          "@type": "Answer",
          text: "يتم تجهيز وشحن الطلبات فوراً، وتصلك الشحنة لباب بيتك خلال 24 إلى 48 ساعة داخل الرياض وجميع المدن والمحافظات الرئيسية في المملكة العربية السعودية عبر شركائنا أرامكس وأي مكان.",
        },
      },
      {
        "@type": "Question",
        name: "هل الشرائح مسبقة الدفع أم مفوترة؟ وهل توجد أي التزامات؟",
        acceptedAnswer: {
          "@type": "Answer",
          text: "جميع شرائحنا مسبقة الدفع (Prepaid) مدفوعة القيمة بالكامل مقدماً، بدون أي فواتير شهرية مفاجئة أو مديونيات أو التزامات بنكية على الإطلاق. تنتهي الخدمة بانتهاء المدة فقط.",
        },
      },
      {
        "@type": "Question",
        name: "هل تدعم الشريحة شبكات الجيل الخامس 5G وأجهزة الراوتر؟",
        acceptedAnswer: {
          "@type": "Answer",
          text: "نعم، كافة الشرائح تدعم أعلى ترددات الجيل الخامس 5G والجيل الرابع 4G LTE بأعلى سرعة متوفرة في موقعك، وتعمل بكفاءة تامة على الهواتف الذكية وأجهزة الراوتر المنزلية والمتنقلة.",
        },
      },
      {
        "@type": "Question",
        name: "كيف يمكنني تجديد الباقة بعد انتهاء فترة الاشتراك؟",
        acceptedAnswer: {
          "@type": "Answer",
          text: "يمكنك تجديد نفس الشريحة أو الترقية لباقة أخرى بكل سهولة عبر التواصل المباشر مع فريق الدعم الفني عبر الواتساب قبل أو بعد انتهاء مدة اشتراكك بأسعار التجديد المخفضة.",
        },
      },
    ],
  };

  return (
    <>
      {/* Google Tag Manager */}
      <Script
        src="https://www.googletagmanager.com/gtm.js?id=GTM-5XR25KPJ"
        strategy="afterInteractive"
      />
      <Script id="google-tag-manager" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
        `}
      </Script>
      {/* Google Tag Manager (noscript) */}
      <noscript>
        <iframe
          src="https://www.googletagmanager.com/ns.html?id=GTM-5XR25KPJ"
          height="0"
          width="0"
          style={{ display: "none", visibility: "hidden" }}
        />
      </noscript>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <main className="min-h-screen bg-white">
        {/* 1. Hero Section (Keeping hero2.png as requested) */}
        <HeroSection />

        {/* 2. Official Telecom Operators Showcase */}
        <PartnersSection />

        {/* 5. Most Demanded / Top Selling Products */}
        <MostDemandedSection />

        {/* 7. Brand / Category Products Showcase */}
        <HomeCategorySections />

        {/* 8. Official Trust & Saudi Business Center Verification */}
        <OfficialTrustSection company={c} />

        {/* 9. Verified Customer Reviews & Testimonials */}
        <CustomerReviews initialReviews={reviews} />

        {/* 10. Frequently Asked Questions (FAQ) */}
        <FaqSection />

        {/* 11. Order Tracking */}
        <OrderAndSupportSection />
      </main>
    </>
  );
}
