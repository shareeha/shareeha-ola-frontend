import { NextRequest } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";

const BACKEND = "https://aware-truth-production-efe58e05.up.railway.app";

export function getBackend(): string {
  return process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || BACKEND;
}

export function revalidateCompany(): void {
  revalidateTag("company");
  revalidatePath("/", "layout");
  revalidatePath("/about", "page");
}

const PRODUCT_TAGS = [
  "products",
  "featured",
  "home_sections",
  "category-products",
  "routers",
  "sim-cards",
  "brands-settings",
  "categories",
] as const;

export function revalidateProducts(productId?: string): void {
  for (const tag of PRODUCT_TAGS) {
    revalidateTag(tag);
  }
  if (productId) {
    revalidateTag(`product_${productId}`);
    revalidatePath(`/product/${productId}`, "page");
  } else {
    revalidatePath("/product/[id]", "page");
  }
  revalidatePath("/", "page");
  revalidatePath("/all-products", "page");
  revalidatePath("/sim-cards", "page");
  revalidatePath("/routers", "page");
  revalidatePath("/[slug]", "page");
  revalidatePath("/sitemap.xml");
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
