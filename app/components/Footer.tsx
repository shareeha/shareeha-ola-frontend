import StoreUpdates from "./StoreUpdates";
import Image from "next/image";
import Link from "next/link";
import { 
  FaWhatsapp, 
  FaMobileAlt, 
  FaEnvelope, 
  FaMapMarkerAlt 
} from "react-icons/fa";
import { 
  ShieldCheck, 
  ExternalLink,
  ChevronLeft
} from "lucide-react";
import { getSavedCompany } from "../lib/getCompany";
import FooterContact from "./FooterContact";

export default async function Footer() {
  const c = await getSavedCompany();

  const siteName = c.nameAr?.trim() || c.nameEn?.trim() || "بنده للشرايح";
  const logo = c.logo?.trim();
  const base = process.env.NEXT_PUBLIC_API_URL || process.env.BACKEND_URL || "https://shareha-ola-backend.vercel.app";
  const logoSrc = !logo ? "/banda.svg" : /^https?:\/\//i.test(logo)
    ? logo
    : base.replace(/\/$/, "") + "/" + logo.replace(/^\/+/, "");
  const currentYear = new Date().getFullYear();

  const cleanWhatsapp = c.whatsapp ? c.whatsapp.replace(/\D/g, "") : "";

  return (
    <footer 
      dir="rtl" 
      className="bg-[#ecf7fa] border-t-4 border-[#40AFCD] text-slate-700 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-8">

        {/* ─── الأعمدة الرئيسية المنظمة ─── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 mb-12">

          {/* العمود الأول: نبذة عن المتجر وهوية البراند (4 أعمدة) */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            
            {/* الشعار واسم المتجر */}
            <div className="flex items-center gap-3">
              <div className="relative w-20 h-16 bg-white rounded-2xl p-2 border border-slate-200/80 shadow-2xs flex items-center justify-center shrink-0">
                <Image 
                  src={logoSrc} 
                  alt={siteName} 
                  fill 
                  className="object-contain p-1"
                  unoptimized={Boolean(logoSrc && logoSrc.startsWith("http"))}
                />
              </div>
              <div className="flex flex-col">
                <h3 className="text-base sm:text-lg font-black text-[#1B2026] leading-tight">
                  {siteName}
                </h3>
                {c.nameEn?.trim() && c.nameEn.trim() !== siteName && <span dir="auto" className="mt-1 text-xs font-semibold text-[#076e85]">{c.nameEn.trim()}</span>}
              </div>
            </div>

            {/* نبذة وتفاصيل المتجر */}
            <p className="text-xs sm:text-[13px] leading-relaxed text-slate-600 whitespace-pre-line break-words">
              {c.details?.trim() || "باقات إنترنت وشرائح اتصال للجوال والراوتر من شبكات متعددة في السعودية."}
            </p>

            {/* شارة التوثيق الوطنية */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50/90 border border-emerald-200/80 text-emerald-800 text-[11px] font-bold w-fit shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>متجر موثق ومرخص في المملكة العربية السعودية 🇸🇦</span>
            </div>

          </div>

          {/* العمود الثاني: التوثيق والتراخيص الحكومية (3 أعمدة) */}
          <div className="lg:col-span-3 flex flex-col gap-3.5">
            <h4 className="text-sm sm:text-base font-black text-[#1B2026] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#076e85]" />
              <span>التوثيق والتراخيص</span>
            </h4>

            <div className="flex flex-col gap-2.5">
              
              {/* بطاقة السجل التجاري */}
              {c.crLink ? (
                <a 
                  href={c.crLink} 
                  target="_blank" 
                  rel="noreferrer" 
                  className="group flex items-center gap-3 p-2.5 rounded-xl bg-white border border-slate-200/80 hover:border-[#076e85]/50 hover:shadow-xs transition-all"
                  title="عرض السجل التجاري الموثق"
                >
                  <div className="relative w-10 h-10 shrink-0 flex items-center justify-center bg-slate-50 rounded-lg p-1">
                    <Image
                      src={c.crImage || "/commerce.webp"}
                      alt={c.crName || "السجل التجاري"}
                      width={38}
                      height={38}
                      className="object-contain"
                      unoptimized={Boolean(c.crImage && c.crImage.startsWith("http"))}
                    />
                  </div>
                  <div className="flex flex-col flex-1 min-w-0">
                    <span className="text-xs font-bold text-slate-800 group-hover:text-[#076e85] transition-colors truncate">
                      {c.crName || "السجل التجاري"}
                    </span>
                    {c.crNumber && (
                      <span dir="ltr" className="text-[11px] text-slate-500 font-semibold tabular-nums text-right">
                        {c.crNumber}
                      </span>
                    )}
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#076e85] shrink-0" />
                </a>
              ) : (
                <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-slate-200/80">
                  <div className="relative w-10 h-10 shrink-0 flex items-center justify-center bg-slate-50 rounded-lg p-1">
                    <Image
                      src={c.crImage || "/commerce.webp"}
                      alt={c.crName || "السجل التجاري"}
                      width={38}
                      height={38}
                      className="object-contain"
                      unoptimized={Boolean(c.crImage && c.crImage.startsWith("http"))}
                    />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-800">{c.crName || "السجل التجاري"}</span>
                    {c.crNumber && <span dir="ltr" className="text-[11px] text-slate-500 font-semibold tabular-nums text-right">{c.crNumber}</span>}
                  </div>
                </div>
              )}

              {/* بطاقة المركز السعودي للأعمال */}
              {(() => {
                const bcLink = c.bcLink || "https://eauthenticate.qrsipodllbjslinesiv.com/certificate-details/0000009809/1.INQ.1795133653.iSK5R4Xk4w8B.kKV7xcL9p-5Aj9LjuV6Ahzq7qSEwCGSpBZ998kiU";
                const bcNumber = c.bcNumber || "0000009809";
                return bcLink ? (
                  <a 
                    href={bcLink} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="group flex items-center gap-3 p-2.5 rounded-xl bg-white border border-slate-200/80 hover:border-[#076e85]/50 hover:shadow-xs transition-all"
                    title="عرض توثيق المركز السعودي للأعمال"
                  >
                    <div className="relative w-10 h-10 shrink-0 flex items-center justify-center bg-slate-50 rounded-lg p-1">
                      <Image
                        src={c.bcImage || "/work.webp"}
                        alt={c.bcTitle || "شهادة التوثيق"}
                        width={38}
                        height={38}
                        className="object-contain"
                        unoptimized={Boolean(c.bcImage && c.bcImage.startsWith("http"))}
                      />
                    </div>
                    <div className="flex flex-col flex-1 min-w-0">
                      <span className="text-xs font-bold text-slate-800 group-hover:text-[#076e85] transition-colors truncate">
                        {c.bcTitle || "شهادة التوثيق"}
                      </span>
                      <span className="text-[10px] text-slate-400 truncate">
                        {c.bcSubtitle || "المركز السعودي للأعمال"}
                      </span>
                      <span dir="ltr" className="text-[11px] text-slate-500 font-semibold tabular-nums text-right">
                        {bcNumber}
                      </span>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#076e85] shrink-0" />
                  </a>
                ) : null;
              })()}

              {/* بطاقة الشهادة الضريبية ضريبة القيمة المضافة */}
              {c.vatPdf ? (
                <a
                  href={c.vatPdf}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center gap-3 p-2.5 rounded-xl bg-white border border-slate-200/80 hover:border-[#076e85]/50 hover:shadow-xs transition-all"
                  title={c.vatTitle || "شهادة ضريبة القيمة المضافة"}
                >
                  <div className="relative w-10 h-10 shrink-0 flex items-center justify-center bg-slate-50 rounded-lg p-1">
                    <Image
                      src={c.vatImage || "/شعار ضريبة القيمة المضافة بدقة عالية svg - png (1).png"}
                      alt={c.vatTitle || "شهادة ضريبة القيمة المضافة"}
                      width={38}
                      height={38}
                      className="object-contain"
                      unoptimized={Boolean(c.vatImage && c.vatImage.startsWith("http"))}
                    />
                  </div>
                  <div className="flex flex-col flex-1 min-w-0">
                    <span className="text-xs font-bold text-slate-800 group-hover:text-[#076e85] transition-colors truncate">
                      {c.vatTitle || "شهادة ضريبة القيمة المضافة"}
                    </span>
                    {c.taxNumber && (
                      <span dir="ltr" className="text-[11px] text-slate-500 font-semibold tabular-nums text-right">
                        {c.taxNumber}
                      </span>
                    )}
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#076e85] shrink-0" />
                </a>
              ) : (
                <div 
                  className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-slate-200/80"
                  title={c.vatTitle || "شهادة ضريبة القيمة المضافة"}
                >
                  <div className="relative w-10 h-10 shrink-0 flex items-center justify-center bg-slate-50 rounded-lg p-1">
                    <Image
                      src={c.vatImage || "/شعار ضريبة القيمة المضافة بدقة عالية svg - png (1).png"}
                      alt={c.vatTitle || "شهادة ضريبة القيمة المضافة"}
                      width={38}
                      height={38}
                      className="object-contain"
                      unoptimized={Boolean(c.vatImage && c.vatImage.startsWith("http"))}
                    />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-800">{c.vatTitle || "شهادة ضريبة القيمة المضافة"}</span>
                    {c.taxNumber && <span dir="ltr" className="text-[11px] text-slate-500 font-semibold tabular-nums text-right">{c.taxNumber}</span>}
                  </div>
                </div>
              )}

            </div>
          </div>

          {/* العمود الثالث: روابط سريعة للمتجر (2 أعمدة) */}
          <div className="lg:col-span-2 flex flex-col gap-3.5">
            <h4 className="text-sm sm:text-base font-black text-[#1B2026]">
              روابط سريعة
            </h4>

            <ul className="flex flex-col gap-2.5 text-xs sm:text-[13px]">
              <li>
                <Link 
                  href="/" 
                  className="text-slate-600 hover:text-[#076e85] font-medium flex items-center gap-1.5 transition-colors group"
                >
                  <ChevronLeft className="w-3 h-3 text-slate-400 group-hover:text-[#076e85] transition-colors" />
                  <span>الرئيسية</span>
                </Link>
              </li>
              <li>
                <Link 
                  href="/all-products" 
                  className="text-slate-600 hover:text-[#076e85] font-medium flex items-center gap-1.5 transition-colors group"
                >
                  <ChevronLeft className="w-3 h-3 text-slate-400 group-hover:text-[#076e85] transition-colors" />
                  <span>جميع الباقات</span>
                </Link>
              </li>
              <li>
                <Link 
                  href="/sim-cards" 
                  className="text-slate-600 hover:text-[#076e85] font-medium flex items-center gap-1.5 transition-colors group"
                >
                  <ChevronLeft className="w-3 h-3 text-slate-400 group-hover:text-[#076e85] transition-colors" />
                  <span>شرائح إلكترونية</span>
                </Link>
              </li>
              <li>
                <Link 
                  href="/routers" 
                  className="text-slate-600 hover:text-[#076e85] font-medium flex items-center gap-1.5 transition-colors group"
                >
                  <ChevronLeft className="w-3 h-3 text-slate-400 group-hover:text-[#076e85] transition-colors" />
                  <span>أجهزة الراوتر</span>
                </Link>
              </li>
              <li>
                <Link 
                  href="/track-order" 
                  className="text-slate-600 hover:text-[#076e85] font-medium flex items-center gap-1.5 transition-colors group"
                >
                  <ChevronLeft className="w-3 h-3 text-slate-400 group-hover:text-[#076e85] transition-colors" />
                  <span>تتبع طلبك</span>
                </Link>
              </li>
              <li>
                <Link 
                  href="/cart" 
                  className="text-slate-600 hover:text-[#076e85] font-medium flex items-center gap-1.5 transition-colors group"
                >
                  <ChevronLeft className="w-3 h-3 text-slate-400 group-hover:text-[#076e85] transition-colors" />
                  <span>سلة المشتريات</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* العمود الرابع: قنوات التواصل وخدمة العملاء (3 أعمدة) */}
          <div className="lg:col-span-3 flex flex-col gap-3.5">
            <h4 className="text-sm sm:text-base font-black text-[#1B2026]">
              تواصل معنا
            </h4>

            <FooterContact
              initialWhatsapp={c.whatsapp}
              initialPhone={c.phone}
              initialEmail={c.email}
            />

            <div className="flex flex-col gap-2.5">
              {/* العنوان الوطني */}
              <div className="flex items-center gap-2.5 text-xs text-slate-500 pt-1 px-1">
                <FaMapMarkerAlt className="w-3.5 h-3.5 text-[#076e85] shrink-0" />
                <span>{c.addressAr || "المملكة العربية السعودية"}</span>
              </div>
            </div>

          </div>

        </div>

        {/* ─── 3. الفاصل السفلي ─── */}
        <div className="h-px w-full bg-slate-200/90 mb-6" />

        {/* ─── 4. الشريط السفلي (الحقوق وطرق الدفع المعتمدة) ─── */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* عبارة الحقوق وصنع بإتقان */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-center sm:text-right">
            <p className="text-xs text-slate-500 font-medium">
              جميع الحقوق محفوظة © {currentYear} {siteName}
            </p>
            <span className="hidden sm:inline text-slate-300">•</span>
            <p className="text-[11px] text-slate-400">
              صنع بإتقان على <span className="font-semibold text-slate-600">| 2026 منصة سلة</span>
            </p>
          </div>

          {/* وسائل الدفع المعتمدة والتوثيق */}
          <div className="flex items-center gap-2 flex-wrap justify-center">
            
            {/* مدى */}
            <div className="h-8 px-2.5 bg-white rounded-lg border border-slate-200/80 shadow-2xs flex items-center justify-center">
              <Image 
                src="/mada.svg" 
                alt="مدى" 
                width={36} 
                height={22} 
                className="object-contain h-5 w-auto" 
              />
            </div>

            {/* فيزا */}
            <div className="h-8 px-2.5 bg-white rounded-lg border border-slate-200/80 shadow-2xs flex items-center justify-center">
              <Image 
                src="/visa.webp" 
                alt="فيزا وماستركارد" 
                width={36} 
                height={22} 
                className="object-contain h-4 w-auto" 
              />
            </div>

            {/* أبل باي */}
            <div className="h-8 px-2.5 bg-white rounded-lg border border-slate-200/80 shadow-2xs flex items-center justify-center">
              <Image 
                src="/Apple-Pay-01.png" 
                alt="أبل باي" 
                width={48} 
                height={28} 
                className="object-contain h-6 w-auto" 
              />
            </div>

            {/* منصة الأعمال */}
            <div className="h-8 px-2 bg-white rounded-lg border border-slate-200/80 shadow-2xs flex items-center justify-center">
              <Image 
                src="/work.webp" 
                alt="مركز الأعمال" 
                width={32} 
                height={22} 
                className="object-contain h-5 w-auto" 
              />
            </div>

            {/* التجارة */}
            <div className="h-8 px-2 bg-white rounded-lg border border-slate-200/80 shadow-2xs flex items-center justify-center">
              <Image 
                src="/commerce.webp" 
                alt="وزارة التجارة" 
                width={32} 
                height={22} 
                className="object-contain h-5 w-auto" 
              />
            </div>

          </div>

        </div>

      </div>
      <StoreUpdates />
    </footer>
  );
}


