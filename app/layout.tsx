import type { Metadata, Viewport } from "next";
import { Cairo } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import ClientLayout from "./components/ClientLayout";
import Footer from "./components/Footer";
import { getCompany } from "./lib/getCompany";
import { isBot2Visitor, applyBotContactOverride } from "./lib/botContact";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "600", "700", "800", "900"],
  display: "swap",
  variable: "--font-cairo",
});

// Single source of truth for the production domain
const SITE_URL = "https://alshariihaaloula.com";

export const viewport: Viewport = {
  themeColor: "#01226B",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export async function generateMetadata(): Promise<Metadata> {
  const c = await getCompany();

  const siteName = c.nameAr || "الشريحه جوال";
  const titleDefault = `${siteName} | أفضل متجر لبيع شرائح الاتصال في السعودية`;
  const description =
    c.details ||
    "الشريحه جوال - تسوق أفضل شرائح الاتصال وباقات الإنترنت من فيرجن وSTC وزين وموبايلي بأسعار مميزة. توصيل سريع لجميع مناطق المملكة العربية السعودية.";
  const ogImage = `${SITE_URL}/logo.webp`;

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: titleDefault,
      template: `%s | ${siteName}`,
    },
    description,
    keywords: [
      "الشريحه جوال",
      "alshariha",
      "شريحه جوال",
      "بيع شرائح الاتصال",
      "شرائح اتصال",
      "باقات إنترنت",
      "شريحة SIM",
      "شريحة بيانات",
      "فيرجن موبايل",
      "Virgin Mobile",
      "STC",
      "زين",
      "موبايلي",
      "إنترنت مفتوح",
      "باقة شهرية",
      "باقة سنوية",
      "5G",
      "4G",
      "شريحة إنترنت",
      "باقة بيانات",
      "سوشيال مفتوح",
      "السعودية",
      "الرياض",
      "جدة",
      "مكة",
      "المدينة",
      "الدمام",
      "الخبر",
      "أرخص باقات الإنترنت",
      "عروض شرائح الاتصال",
    ],
    authors: [{ name: siteName, url: SITE_URL }],
    creator: siteName,
    publisher: siteName,
    robots: {
      index: true,
      follow: true,
      nocache: false,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/web-app-manifest-192x192.png", type: "image/png" },
      ],
      apple: [
        { url: "/web-app-manifest-192x192.png", sizes: "180x180", type: "image/png" },
      ],
      shortcut: ["/favicon.ico"],
    },
    openGraph: {
      type: "website",
      locale: "ar_SA",
      url: SITE_URL,
      siteName,
      title: titleDefault,
      description,
      images: [
        {
          url: `${SITE_URL}/logo.webp`,
          secureUrl: `${SITE_URL}/logo.webp`,
          width: 512,
          height: 512,
          alt: siteName,
          type: "image/webp",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: titleDefault,
      description,
      images: [`${SITE_URL}/opengraph-image.png`],
      creator: "@alshariyaa",
      site: "@alshariyaa",
    },
    alternates: {
      canonical: SITE_URL,
      languages: { "ar-SA": SITE_URL },
    },
    verification: {
      google:
        process.env.GOOGLE_SITE_VERIFICATION ||
        process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
        undefined,
    },
    category: "electronics",
    other: {
      "mobile-web-app-capable": "yes",
      "apple-mobile-web-app-capable": "yes",
      "apple-mobile-web-app-status-bar-style": "black-translucent",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const rawCompany = await getCompany();
  // Keep RootLayout ISR-friendly (no cookies()/headers()); per-visitor Bot 2 overrides sync on client.
  const isBot2 = isBot2Visitor({});
  const company = applyBotContactOverride(rawCompany, isBot2);

  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <head>
        <Script id="google-tag-manager" strategy="beforeInteractive">
          {`window.dataLayer = window.dataLayer || [];
window.dataLayer.push({"gtm.start": Date.now(), event: "gtm.js"});
function gtag(){ window.dataLayer.push(arguments); }
(function () {
  var script = document.createElement("script");
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtm.js?id=GTM-WT8BBXSQ";
  document.head.appendChild(script);
})();`}
        </Script>
        <meta name="domain-verification" content="43efa0d6d7767f51273921f2463fe64e858a40324aae58b636b6701d6160b16a" />

        {/* Preconnect to Image CDN */}
        <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="" />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />

        {/* Snap Pixel Base Code */}
        <Script id="snap-pixel-base" strategy="lazyOnload">
          {`(function(e,t,n){if(e.snaptr)return;var a=e.snaptr=function()
{a.handleRequest?a.handleRequest.apply(a,arguments):a.queue.push(arguments)};
a.queue=[];var s='script';r=t.createElement(s);r.async=!0;
r.src=n;var u=t.getElementsByTagName(s)[0];
u.parentNode.insertBefore(r,u);})(window,document,
'https://sc-static.net/scevent.min.js');
snaptr('init','fa4cbf22-9c14-43d5-a2e6-0a1910358f11',{});`}
        </Script>


      </head>
      <body
        className={`${cairo.className} font-sans antialiased`}
        suppressHydrationWarning
      >

        <noscript>
          <iframe
            title="Google Tag Manager"
            src="https://www.googletagmanager.com/ns.html?id=GTM-WT8BBXSQ"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <ClientLayout footer={<Footer />} whatsapp={company.whatsapp}>
          {children}
        </ClientLayout>
      </body>
    </html>
  );
}

