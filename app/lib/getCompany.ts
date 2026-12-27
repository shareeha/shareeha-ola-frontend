import { cache } from "react";
import type { CompanyData } from "./company";
import { updateCompanyBrand } from "./companyBrand";
export type { CompanyData };

const BACKEND =
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "https://shareha-ola-backend.vercel.app";

let lastCompany: CompanyData | undefined;

export const getSavedCompany = cache(async (): Promise<CompanyData> => {
  try {
    const r = await fetch(`${BACKEND}/api/admin/company/public`, {
      next: { revalidate: 2592000, tags: ["company"] },
      signal: AbortSignal.timeout(10000),
    });
    if (r.ok) {
      const text = await r.text();
      if (text && text.trim()) {
        try {
          const data = JSON.parse(text);
          if (data && typeof data === "object") {
            lastCompany = data as CompanyData;
            return lastCompany;
          }
        } catch {
          // JSON parsing failed
        }
      }
    }
  } catch { /* Use the last valid public data on this instance. */ }
  // A transient error must never produce a cached blank footer.
  const { unstable_noStore } = await import("next/cache");
  unstable_noStore();
  return lastCompany ?? {};
});

export const getCompany = cache(async (): Promise<CompanyData> =>
  updateCompanyBrand(await getSavedCompany())
);
