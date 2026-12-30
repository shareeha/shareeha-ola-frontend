import { SITE_URL } from "./lib/storefront";
﻿import { MetadataRoute } from "next";

export const revalidate = 86400;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Block aggressive commercial scrapers that consume quota
      {
        userAgent: [
          "AhrefsBot",
          "SemrushBot",
          "MJ12bot",
          "DotBot",
          "PetalBot",
          "DataForSeoBot",
          "Baiduspider",
          "YandexBot",
          "Sogou web spider",
          "ZoominfoBot",
          "Seekport",
        ],
        disallow: ["/"],
      },
      {
        userAgent: "Bytespider",
        allow: [
          "/$",
          "/?",
          "/all-products",
          "/routers",
          "/sim-cards",
          "/search",
          "/tiktok-catalog.xml",
          "/api/catalog/tiktok",
          "/api/feeds/tiktok-catalog",
          "/product/",
          "/catalog/",
          "/_next/static/",
          "/_next/image",
        ],
        disallow: ["/"],
      },
      // TikTok Catalog / Ad crawler
      {
        userAgent: ["TikTokBot", "TikTokSpider", "ByteDance"],
        allow: [
          "/tiktok-catalog.xml",
          "/api/catalog/tiktok",
          "/api/feeds/tiktok-catalog",
          "/product/",
        ],
        disallow: ["/admin/", "/checkout/", "/account/", "/auth/", "/cart/"],
      },
      // Googlebot, Googlebot-Image, Storebot-Google, AdsBot: full access to products, pages, and rendering assets
      {
        userAgent: [
          "Googlebot",
          "Googlebot-Image",
          "Storebot-Google",
          "AdsBot-Google",
          "AdsBot-Google-Mobile",
        ],
        allow: ["/", "/_next/static/", "/_next/image/"],
        disallow: ["/admin/", "/api/", "/checkout/", "/account/", "/auth/", "/cart/", "/maintenance/"],
      },
      // All other search engine crawlers (Bing, etc.)
      {
        userAgent: "*",
        allow: ["/", "/_next/static/", "/_next/image/"],
        disallow: [
          "/admin/",
          "/api/",
          "/checkout/",
          "/checkout/verify/",
          "/account/",
          "/auth/",
          "/cart/",
          "/search/",
          "/maintenance/",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
