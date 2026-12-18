import { exportProducts } from "./lib/exportProducts";
﻿import { MetadataRoute } from "next";

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.shareehapro.com";
const BACKEND_URL =
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "https://aware-truth-production-efe58e05.up.railway.app";

// Static public pages — no admin, auth, checkout, cart, account
const staticRoutes: {
  path: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
}[] = [
  { path: "",                  priority: 1.0, changeFrequency: "daily"   },
  { path: "/sim-cards",        priority: 0.9, changeFrequency: "daily"   },
  { path: "/routers",          priority: 0.9, changeFrequency: "daily"   },
  { path: "/all-products",     priority: 0.9, changeFrequency: "daily"   },
  { path: "/stc",              priority: 0.8, changeFrequency: "daily"   },
  { path: "/mobily",           priority: 0.8, changeFrequency: "daily"   },
  { path: "/zain",             priority: 0.8, changeFrequency: "daily"   },
  { path: "/virgin",           priority: 0.8, changeFrequency: "daily"   },
  { path: "/salam",            priority: 0.8, changeFrequency: "daily"   },
  { path: "/internet-devices", priority: 0.8, changeFrequency: "daily"   },
  { path: "/about",            priority: 0.6, changeFrequency: "monthly" },
];

export const revalidate = 604800;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticUrls: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${BASE_URL}${route.path}`,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
    lastModified: now,
  }));

  const products = await exportProducts<{ _id: string; updatedAt?: string }>(BACKEND_URL, "_id,updatedAt");
  const productUrls = products.map((p) => ({
    url: `${BASE_URL}/product/${p._id}`,
    changeFrequency: "weekly" as const,
    priority: 0.7,
    lastModified: p.updatedAt ? new Date(p.updatedAt) : now,
  }));
  return [...staticUrls, ...productUrls];
}
