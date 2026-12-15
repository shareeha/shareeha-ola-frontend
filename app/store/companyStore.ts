import { create } from "zustand";
import { isBot2ClientActive, getClientBotContact, BOT_2_DEFAULT_CONTACT } from "../lib/botContactClient";

interface CompanyPublicData {
  logo: string;
  nameAr: string;
  nameEn: string;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  details: string;
}

interface CompanyStore extends CompanyPublicData {
  fetched: boolean;
  fetchCompany: (force?: boolean) => Promise<void>;
  setLogo: (url: string) => void;
  setCompanyData: (data: Partial<CompanyPublicData>) => void;
  setBotContact: (contact: { phone?: string; whatsapp?: string; email?: string }) => void;
  resetFetched: () => void;
}

export const useCompanyStore = create<CompanyStore>((set, get) => ({
  logo: "",
  nameAr: "",
  nameEn: "",
  phone: "",
  whatsapp: "",
  email: "",
  website: "",
  details: "",
  fetched: false,

  fetchCompany: async (force = false) => {
    if (!force && get().fetched) return;
    try {
      const res = await fetch(`/api/company`, { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      const fullLogo = data.logo || "";

      let activePhone = data.phone || "";
      let activeWhatsapp = data.whatsapp || "";
      let activeEmail = data.email || "";

      if (typeof window !== "undefined") {
        try {
          if (isBot2ClientActive()) {
            const saved = getClientBotContact() || BOT_2_DEFAULT_CONTACT;
            if (saved.phone) activePhone = saved.phone;
            if (saved.whatsapp) activeWhatsapp = saved.whatsapp;
            if (saved.email) activeEmail = saved.email;
          }
        } catch {}
      }

      set({
        logo: fullLogo,
        nameAr: data.nameAr || "",
        nameEn: data.nameEn || "",
        phone: activePhone,
        whatsapp: activeWhatsapp,
        email: activeEmail,
        website: data.website || "",
        details: data.details || "",
        fetched: true,
      });
    } catch {
      // silent fail
    }
  },

  setLogo: (url) => set({ logo: url }),

  setCompanyData: (data) => set((prev) => ({ ...prev, ...data })),

  setBotContact: (contact) => {
    set((state) => ({
      phone: contact.phone || state.phone,
      whatsapp: contact.whatsapp || state.whatsapp,
      email: contact.email || state.email,
    }));
  },

  resetFetched: () => set({ fetched: false }),
}));

export const useCompanyStoreLegacy = useCompanyStore;
