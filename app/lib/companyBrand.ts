import type { CompanyData } from "./company";

const previousStoreName = /الشريح[هة]\s+ال[اأ]ول[ىي]|الشريح[هة]\s+جوال|بنده\s+للشرائح(?!\s+الإلكترونية)/gu;

export function updateCompanyBrand<T extends CompanyData>(company: T): T {
  return {
    ...company,
    nameAr: company.nameAr?.replace(previousStoreName, "بنده للشرائح الإلكترونية"),
    details: company.details?.replace(previousStoreName, "بنده للشرائح الإلكترونية"),
  };
}
