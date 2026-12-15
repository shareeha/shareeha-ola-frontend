import type { CompanyData } from "./company";

const previousStoreName = /الشريح[هة]\s+ال[اأ]ول[ىي]/gu;

export function updateCompanyBrand<T extends CompanyData>(company: T): T {
  return {
    ...company,
    nameAr: company.nameAr?.replace(previousStoreName, "الشريحه جوال"),
    details: company.details?.replace(previousStoreName, "الشريحه جوال"),
  };
}
