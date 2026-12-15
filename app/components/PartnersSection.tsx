import Image from "next/image";
import Link from "next/link";
import { Radio, Signal } from "lucide-react";

interface PartnerLogo {
  name: string;
  slug: string;
  logo: string;
  alt: string;
}

const partners: PartnerLogo[] = [
  {
    name: "STC",
    slug: "/stc",
    logo: "/stc.webp",
    alt: "STC",
  },
  {
    name: "Mobily",
    slug: "/mobily",
    logo: "/mobilay.webp",
    alt: "Mobily",
  },
  {
    name: "Zain",
    slug: "/zain",
    logo: "/zein.webp",
    alt: "Zain",
  },
  {
    name: "Virgin Mobile",
    slug: "/virgin",
    logo: "/vergin.webp",
    alt: "Virgin Mobile",
  },
  {
    name: "Salam",
    slug: "/salam",
    logo: "/sslam.webp",
    alt: "Salam Telecom",
  },
];

export default function PartnersSection() {
  const renderLogo = (p: PartnerLogo, idx?: number) => (
    <Link
      key={idx !== undefined ? `${p.name}-${idx}` : p.name}
      href={p.slug}
      prefetch={false}
      className="group relative flex items-center justify-center h-16 sm:h-20 px-4 sm:px-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md hover:border-[#02B9FA] transition-all duration-300 hover:-translate-y-0.5"
    >
      <div className="relative w-24 sm:w-28 h-10 sm:h-12 flex items-center justify-center">
        <Image
          src={p.logo}
          alt={p.alt}
          fill
          className="object-contain transition-transform duration-300 group-hover:scale-105"
        />
      </div>
    </Link>
  );

  return (
    <section 
      dir="rtl" 
      className="w-full py-8 sm:py-14 relative overflow-hidden bg-gradient-to-b from-white via-slate-50/50 to-white"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header - Refined responsive typography */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-6 sm:mb-10">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 mb-2">
              <Radio className="w-3 h-3 text-[#02B9FA] animate-pulse" />
              <span className="text-[11px] sm:text-xs font-bold text-[#005AAD]">شبكات الاتصالات المعتمدة بالمملكة</span>
            </div>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-[#01226B]">
              شركاؤنا الرسميون وشبكات الاتصال
            </h2>
            <p className="text-gray-500 text-xs sm:text-sm mt-1 max-w-xl">
              نوفر لك باقات معتمدة ومباشرة من كبرى شركات الاتصالات السعودية بأفضل الأسعار وأعلى سرعات 5G مع ضمان رسمي وتفعيل إلكتروني فوري
            </p>
          </div>

          <div className="flex items-center gap-2 text-[11px] sm:text-xs font-bold text-gray-600 bg-white px-3.5 py-2 rounded-xl border border-slate-200 shadow-xs shrink-0 self-start md:self-end">
            <Signal className="w-3.5 h-3.5 text-emerald-500" />
            <span>تغطية شاملة وموثقة في جميع مناطق المملكة</span>
          </div>
        </div>

        {/* Mobile View: Logomarks side by side moving smoothly */}
        <div className="sm:hidden relative overflow-hidden -mx-4 px-4 py-1 mb-2">
          <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />

          <div className="flex overflow-hidden" dir="ltr">
            <div className="animate-cards-scroll flex items-center gap-2.5 shrink-0">
              {[...partners, ...partners].map((p, idx) => (
                <div key={idx} dir="rtl" className="w-28 shrink-0">
                  {renderLogo(p, idx)}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Desktop / Tablet View: Side by Side Logos in one sleek row */}
        <div className="hidden sm:grid sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {partners.map((p) => renderLogo(p))}
        </div>

      </div>
    </section>
  );
}