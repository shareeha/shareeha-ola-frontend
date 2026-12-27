import type { CompanyData } from "./company";

const previousStoreName = /الشريح[هة]\s+ال[اأ]ول[ىي]|الشريح[هة]\s+جوال/gu;

export function updateCompanyBrand<T extends CompanyData>(company: T): T {
  return {
    ...company,
    nameAr: company.nameAr?.replace(previousStoreName, "بنده للشرائح"),
    details: company.details?.replace(previousStoreName, "بنده للشرائح"),
  };
}
