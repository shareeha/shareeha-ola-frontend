import { NextRequest } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";

const BACKEND = "https://aware-truth-production-efe58e05.up.railway.app";

export function getBackend(): string {
  return process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || BACKEND;
}

export function revalidateCompany(): void {
  revalidateTag("company");
  revalidatePath("/about", "page");
}

export function revalidateProducts(productId?: string | string[], membershipChanged = true): void {
  const input = Array.isArray(productId) ? productId : productId ? [productId] : [];
  const ids = new Set(input.filter(id => typeof id === "string" && /^[a-f0-9]{24}$/i.test(id)));
  for (const tag of ["products", "featured", "home_sections", "category-products", "routers", "sim-cards"]) {
    revalidateTag(tag);
  }
  if (!ids.size) revalidateTag("product-details");
  if (membershipChanged || !ids.size) revalidateTag("related-selection");
  for (const id of ids) {
    revalidateTag("product_" + id.toLowerCase());
    revalidatePath("/product/" + id);
  }
  if (membershipChanged) revalidatePath("/sitemap.xml");
}

export function forwardCookies(req: NextRequest, init: RequestInit): RequestInit {
  const cookie = req.headers.get("cookie") || "";
  // Use INTERNAL_SECRET so the backend skips CSRF/origin checks for BFF calls
  const internalSecret = process.env.INTERNAL_SECRET || "";
  const headers: Record<string, string> = {
    ...(init.headers as Record<string, string>),
    cookie,
    "x-internal-secret": internalSecret,
  };
  if (init.body instanceof FormData) {
    delete headers["content-type"];
    delete headers["Content-Type"];
  }
  return { ...init, headers };
}
