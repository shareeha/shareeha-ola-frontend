"use client";

import { useEffect, useState } from "react";
import { FaWhatsapp, FaMobileAlt, FaEnvelope } from "react-icons/fa";
import {
  BOT_CONTACT_EVENT,
  isBot2ClientActive,
  getClientBotContact,
  BOT_2_DEFAULT_CONTACT,
  BotContact,
} from "../lib/botContactClient";

interface FooterContactProps {
  initialWhatsapp?: string;
  initialPhone?: string;
  initialEmail?: string;
}

export default function FooterContact({
  initialWhatsapp = "",
  initialPhone = "",
  initialEmail = "",
}: FooterContactProps) {
  const [contact, setContact] = useState<BotContact>({
    whatsapp: initialWhatsapp,
    phone: initialPhone,
    email: initialEmail,
  });

  useEffect(() => {
    if (!isBot2ClientActive()) {
      setContact({
        whatsapp: initialWhatsapp,
        phone: initialPhone,
        email: initialEmail,
      });
    }
  }, [initialWhatsapp, initialPhone, initialEmail]);

  useEffect(() => {
    if (isBot2ClientActive()) {
      const saved = getClientBotContact() || BOT_2_DEFAULT_CONTACT;
      setContact((prev) => ({
        whatsapp: saved.whatsapp || prev.whatsapp,
        phone: saved.phone || prev.phone,
        email: saved.email || prev.email,
      }));
    }

    const handleUpdate = (e: Event) => {
      const custom = e as CustomEvent<{ isBot2: boolean; contact?: BotContact }>;
      if (custom.detail?.isBot2) {
        const newContact = custom.detail.contact || BOT_2_DEFAULT_CONTACT;
        setContact({
          whatsapp: newContact.whatsapp || BOT_2_DEFAULT_CONTACT.whatsapp,
          phone: newContact.phone || BOT_2_DEFAULT_CONTACT.phone,
          email: newContact.email || BOT_2_DEFAULT_CONTACT.email,
        });
      }
    };

    const handleStorage = () => {
      if (isBot2ClientActive()) {
        const saved = getClientBotContact() || BOT_2_DEFAULT_CONTACT;
        setContact((prev) => ({
          whatsapp: saved.whatsapp || prev.whatsapp,
          phone: saved.phone || prev.phone,
          email: saved.email || prev.email,
        }));
      }
    };

    window.addEventListener(BOT_CONTACT_EVENT, handleUpdate);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener(BOT_CONTACT_EVENT, handleUpdate);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const cleanWhatsapp = contact.whatsapp ? contact.whatsapp.replace(/\D/g, "") : "";

  return (
    <div className="flex flex-col gap-2.5">
      {/* واتساب */}
      {contact.whatsapp && (
        <a
          href={`https://wa.me/${cleanWhatsapp}`}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-slate-200/80 hover:border-emerald-300 hover:bg-emerald-50/40 transition-all text-slate-700 shadow-2xs group"
        >
          <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 shrink-0 group-hover:bg-emerald-100 transition-colors">
            <FaWhatsapp size={16} />
          </span>
          <div className="flex flex-col">
            <span className="text-[10.5px] text-slate-400 font-medium">محادثة واتساب سريعة</span>
            <span dir="ltr" className="text-xs font-bold text-slate-800 text-right">
              {contact.whatsapp}
            </span>
          </div>
        </a>
      )}

      {/* الهاتف / الجوال */}
      {contact.phone && (
        <a
          href={`tel:${contact.phone}`}
          className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-slate-200/80 hover:border-blue-300 hover:bg-blue-50/40 transition-all text-slate-700 shadow-2xs group"
        >
          <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-50 text-[#005AAD] shrink-0 group-hover:bg-blue-100 transition-colors">
            <FaMobileAlt size={15} />
          </span>
          <div className="flex flex-col">
            <span className="text-[10.5px] text-slate-400 font-medium">اتصال مباشر</span>
            <span dir="ltr" className="text-xs font-bold text-slate-800 text-right">
              {contact.phone}
            </span>
          </div>
        </a>
      )}

      {/* البريد الإلكتروني */}
      {contact.email && (
        <a
          href={`mailto:${contact.email}`}
          className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-slate-200/80 hover:border-blue-300 hover:bg-blue-50/40 transition-all text-slate-700 shadow-2xs group"
        >
          <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 text-[#01226B] shrink-0 group-hover:bg-blue-100 transition-colors">
            <FaEnvelope size={14} />
          </span>
          <div className="flex flex-col min-w-0">
            <span className="text-[10.5px] text-slate-400 font-medium">البريد الإلكتروني</span>
            <span dir="ltr" className="text-xs font-bold text-slate-800 truncate text-right">
              {contact.email}
            </span>
          </div>
        </a>
      )}
    </div>
  );
}
