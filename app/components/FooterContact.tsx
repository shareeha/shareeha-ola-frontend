import { FaWhatsapp, FaMobileAlt, FaEnvelope } from "react-icons/fa";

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
  const contact = { whatsapp: initialWhatsapp, phone: initialPhone, email: initialEmail };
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
