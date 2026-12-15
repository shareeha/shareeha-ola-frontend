import { cache } from "react";
import type { CompanyData } from "./company";
import { updateCompanyBrand } from "./companyBrand";
export type { CompanyData };

const BACKEND =
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "https://aware-truth-production-efe58e05.up.railway.app";

export const getCompany = cache(async (): Promise<CompanyData> => {
  try {
    const r = await fetch(`${BACKEND}/api/admin/company/public`, {
      next: { revalidate: 86400, tags: ["company"] },
      signal: AbortSignal.timeout(10000),
    });
    if (r.ok) {
      const text = await r.text();
      if (text && text.trim()) {
        try {
          const data = JSON.parse(text);
          if (data && typeof data === "object") {
            return updateCompanyBrand(data as CompanyData);
          }
        } catch {
          // JSON parsing failed
        }
      }
    }
    return {};
  } catch {
    return {};
  }
});
