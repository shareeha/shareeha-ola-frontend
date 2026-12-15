"use client";
import { useEffect, useState } from "react";
import { useCompanyStore } from "../store/companyStore";
import { X } from "lucide-react";
import {
  BOT_CONTACT_EVENT,
  isBot2ClientActive,
  getClientBotContact,
  BOT_2_DEFAULT_CONTACT,
  BotContact,
} from "../lib/botContactClient";

export default function WhatsappButton({ whatsapp: propWhatsapp }: { whatsapp?: string }) {
  const { whatsapp: storeWhatsapp, fetchCompany } = useCompanyStore();
  const [dismissed, setDismissed] = useState(false);
  const [currentWhatsapp, setCurrentWhatsapp] = useState(propWhatsapp || storeWhatsapp || "");

  useEffect(() => {
    if (typeof window !== "undefined") {
      if (sessionStorage.getItem("whatsapp_dismissed") === "true") {
        setDismissed(true);
      }
    }
  }, []);

  useEffect(() => {
    if (isBot2ClientActive()) {
      const saved = getClientBotContact() || BOT_2_DEFAULT_CONTACT;
      if (saved.whatsapp) setCurrentWhatsapp(saved.whatsapp);
    } else {
      if (!propWhatsapp && !storeWhatsapp) {
        fetchCompany();
      } else {
        setCurrentWhatsapp(propWhatsapp || storeWhatsapp || "");
      }
    }

    const handleUpdate = (e: Event) => {
      const custom = e as CustomEvent<{ isBot2: boolean; contact?: BotContact }>;
      if (custom.detail?.isBot2 && custom.detail.contact?.whatsapp) {
        setCurrentWhatsapp(custom.detail.contact.whatsapp);
      }
    };

    const handleStorage = () => {
      if (isBot2ClientActive()) {
        const saved = getClientBotContact() || BOT_2_DEFAULT_CONTACT;
        if (saved.whatsapp) setCurrentWhatsapp(saved.whatsapp);
      }
    };

    window.addEventListener(BOT_CONTACT_EVENT, handleUpdate);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener(BOT_CONTACT_EVENT, handleUpdate);
      window.removeEventListener("storage", handleStorage);
    };
  }, [propWhatsapp, storeWhatsapp, fetchCompany]);

  if (dismissed) return null;

  const activeWhatsapp = currentWhatsapp || propWhatsapp || storeWhatsapp;
  const number = activeWhatsapp ? activeWhatsapp.replace(/\D/g, "") : "966583054073";

  return (
    <div className="fixed bottom-5 right-4 sm:right-8 z-50 flex items-center group">
      <button
        onClick={() => {
          setDismissed(true);
          sessionStorage.setItem("whatsapp_dismissed", "true");
        }}
        aria-label="إغلاق زر الواتساب"
        title="إغلاق الزر"
        className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 absolute -top-2 -left-2 bg-slate-800 text-white rounded-full p-1 shadow-md hover:bg-slate-900 z-10 cursor-pointer"
      >
        <X className="w-3 h-3" />
      </button>
      <a
        href={`https://wa.me/${number}`}
        target="_blank"
        rel="noopener noreferrer"
        className="bg-emerald-500 hover:bg-emerald-600 text-white rounded-full w-13 h-13 sm:w-14 sm:h-14 flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 active:scale-95"
        aria-label="تواصل معنا عبر واتساب"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 sm:w-7 sm:h-7 shrink-0">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
      </a>
    </div>
  );
}
