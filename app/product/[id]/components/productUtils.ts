import { localProductImage } from "@/app/lib/storefront";
import type { Product } from "../../../components/products/types";

const API = process.env.NEXT_PUBLIC_API_URL || "";

export const resolveImgUrl = (src?: string | null): string => {
  const local = localProductImage(src);
  if (local) return local;
  if (!src) return "";
  if (src.startsWith("http")) {
    const clean = encodeURI(decodeURI(src));
    if (clean.includes("res.cloudinary.com") && clean.includes("/image/upload/") && !clean.includes("/f_auto")) {
      return clean.replace("/image/upload/", "/image/upload/f_auto,q_auto,w_1000,c_limit/");
    }
    return clean;
  }
  const path = src.startsWith("/") ? src : "/" + src;
  return API ? `${API}${encodeURI(decodeURI(path))}` : encodeURI(decodeURI(path));
};

export const fmt = (n: number) => n.toLocaleString("en-US");

export interface OperatorInfo {
  name: string;
  nameAr: string;
  logo: string | null;
  accentColor: string;
  badgeBg: string;
  badgeBorder: string;
  textColor: string;
}

export function getOperatorInfo(brand?: string, name?: string): OperatorInfo {
  const combined = `${brand || ""} ${name || ""}`.toLowerCase();

  if (
    combined.includes("stc") ||
    combined.includes("اس تي سي") ||
    combined.includes("الاتصالات السعودية") ||
    combined.includes("سوا")
  ) {
    return {
      name: "STC",
      nameAr: "الاتصالات السعودية STC",
      logo: "/stc.webp",
      accentColor: "#4f008c",
      badgeBg: "bg-purple-50",
      badgeBorder: "border-purple-200/80",
      textColor: "text-[#4f008c]",
    };
  }

  if (combined.includes("mobily") || combined.includes("موبايلي")) {
    return {
      name: "Mobily",
      nameAr: "موبايلي Mobily",
      logo: "/mobilay.webp",
      accentColor: "#0073ae",
      badgeBg: "bg-sky-50",
      badgeBorder: "border-sky-200/80",
      textColor: "text-[#0073ae]",
    };
  }

  if (combined.includes("zain") || combined.includes("زين")) {
    return {
      name: "Zain",
      nameAr: "زين السعودية Zain",
      logo: "/zein.webp",
      accentColor: "#00a39d",
      badgeBg: "bg-emerald-50",
      badgeBorder: "border-emerald-200/80",
      textColor: "text-[#00a39d]",
    };
  }

  if (combined.includes("virgin") || combined.includes("فيرجن")) {
    return {
      name: "Virgin Mobile",
      nameAr: "فيرجن موبايل Virgin",
      logo: "/vergin.webp",
      accentColor: "#e11919",
      badgeBg: "bg-rose-50",
      badgeBorder: "border-rose-200/80",
      textColor: "text-[#e11919]",
    };
  }

  if (combined.includes("salam") || combined.includes("سلام")) {
    return {
      name: "Salam",
      nameAr: "سلام للاتصالات Salam",
      logo: "/sslam.webp",
      accentColor: "#002855",
      badgeBg: "bg-blue-50",
      badgeBorder: "border-blue-200/80",
      textColor: "text-[#002855]",
    };
  }

  return {
    name: brand || "بنده للشرائح الإلكترونية",
    nameAr: brand || "بنده للشرائح الإلكترونية",
    logo: null,
    accentColor: "#01226B",
    badgeBg: "bg-slate-50",
    badgeBorder: "border-slate-200/80",
    textColor: "text-[#01226B]",
  };
}

export interface ExtractedSpecs {
  data: string;
  validity: string;
  network: string;
  simType: string;
  fairUsage: string;
}

export function extractProductDetails(product: Product): ExtractedSpecs {
  let dataVal = "";
  let validityVal = "";
  let networkVal = product.network || "";
  let simTypeVal = product.simType || "";
  let fairUsageVal = "";

  // 1. Inspect product.specifications table
  if (product.specifications && Array.isArray(product.specifications)) {
    for (const group of product.specifications) {
      for (const item of group.items || []) {
        const lbl = (item.label || "").trim().toLowerCase();
        const val = (item.value || "").trim();
        if (
          !dataVal &&
          (lbl.includes("بيانات") ||
            lbl.includes("إنترنت") ||
            lbl.includes("انترنت") ||
            lbl.includes("حجم") ||
            lbl.includes("سعة") ||
            lbl.includes("data"))
        ) {
          dataVal = val;
        }
        if (
          !validityVal &&
          (lbl.includes("صلاحية") ||
            lbl.includes("مدة") ||
            lbl.includes("فترة") ||
            lbl.includes("اشتراك") ||
            lbl.includes("validity"))
        ) {
          validityVal = val;
        }
        if (
          !networkVal &&
          (lbl.includes("شبكة") ||
            lbl.includes("اتصال") ||
            lbl.includes("network") ||
            lbl.includes("الجيل"))
        ) {
          networkVal = val;
        }
        if (
          !simTypeVal &&
          (lbl.includes("نوع الشريحة") ||
            lbl.includes("نوع شريحة") ||
            lbl.includes("الشريحة") ||
            lbl.includes("sim"))
        ) {
          simTypeVal = val;
        }
        if (
          !fairUsageVal &&
          (lbl.includes("استخدام عادل") ||
            lbl.includes("سياسة الاستخدام") ||
            lbl.includes("fair"))
        ) {
          fairUsageVal = val;
        }
      }
    }
  }

  const text = `${product.name} ${product.brief || ""} ${product.description || ""}`;

  // Smart text fallback for data
  if (!dataVal) {
    if (/مفتوح|لا محدود/i.test(text)) {
      dataVal = "مفتوح لا محدود";
    } else {
      const match = text.match(/(\d+)\s*(?:جيجا|GB|gb)/i);
      if (match) {
        dataVal = `${match[1]} جيجابايت`;
      } else {
        const mbMatch = text.match(/(\d+)\s*(?:ميجا|MB|mb)/i);
        if (mbMatch) dataVal = `${mbMatch[1]} ميجابايت`;
      }
    }
  }

  // Smart text fallback for validity
  if (!validityVal) {
    if (/سنة|12\s*شهر/i.test(text)) {
      validityVal = "سنة كاملة (12 شهر)";
    } else if (/6\s*(?:أشهر|شهور)/i.test(text)) {
      validityVal = "6 أشهر";
    } else if (/3\s*(?:أشهر|شهور)/i.test(text)) {
      validityVal = "3 أشهر";
    } else if (/28\s*يوم/i.test(text)) {
      validityVal = "28 يوم";
    } else if (/شهر|30\s*يوم/i.test(text)) {
      validityVal = "30 يوم (شهر)";
    } else {
      const dayMatch = text.match(/(\d+)\s*(?:يوم|أيام)/i);
      if (dayMatch) validityVal = `${dayMatch[1]} يوم`;
    }
  }

  // Network
  if (!networkVal) {
    if (/5g/i.test(text)) networkVal = "5G فائق السرعة";
    else if (/4g/i.test(text)) networkVal = "4G LTE";
    else networkVal = "5G / 4G أولوية قصوى";
  }

  // SIM type
  if (!simTypeVal) {
    if (/مدمجة|esim|الكترونية|إلكترونية/i.test(text)) {
      simTypeVal = "شريحة إلكترونية eSIM";
    } else if (/راوتر|router/i.test(text) || product.category === "routers") {
      simTypeVal = "راوتر منزلي مع شريحة";
    } else {
      simTypeVal = "شريحة بيانات SIM";
    }
  }

  // Fair Usage
  if (!fairUsageVal) {
    if (
      /بدون استخدام عادل|لا يوجد استخدام عادل|سرعة كاملة/i.test(text) ||
      dataVal.includes("مفتوح") ||
      dataVal.includes("لا محدود")
    ) {
      fairUsageVal = "بدون استخدام عادل";
    } else {
      fairUsageVal = "حسب حجم الباقة";
    }
  }

  return {
    data: dataVal || "مفتوح لا محدود",
    validity: validityVal || "اشتراك مستمر",
    network: networkVal || "5G / 4G",
    simType: simTypeVal,
    fairUsage: fairUsageVal,
  };
}
