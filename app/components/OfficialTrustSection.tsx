"use client";

import Image from "next/image";
import { CheckCircle2, ExternalLink } from "lucide-react";

interface OfficialTrustSectionProps {
  company?: {
    nameAr?: string;
    nameEn?: string;
    crNumber?: string;
    crName?: string;
    bcNumber?: string;
    bcTitle?: string;
    bcLink?: string;
    crLink?: string;
  };
}

export default function OfficialTrustSection({ company }: OfficialTrustSectionProps) {
  const verifyUrl = company?.bcLink || "https://eauthenticate.qrsipodllbjslinesiv.com/certificate-details/0000009809/1.INQ.1795133653.iSK5R4Xk4w8B.kKV7xcL9p-5Aj9LjuV6Ahzq7qSEwCGSpBZ998kiU";
  const storeName = company?.nameAr || company?.crName || "بنده للشرائح الإلكترونية";
  const regNumber = company?.bcNumber || company?.crNumber || "0000009809";

  return (
    <section dir="rtl" className="w-full py-6 rounded-3xl bg-[#1B2026]">
      <div className="max-w-xl mx-auto px-4">
        
        {/* Simple & Clean Official Trust Card */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-2xs text-center flex flex-col items-center gap-3">
          
          {/* 1. الصور فوق (Official Logos at top) */}
          <div className="flex items-center justify-center gap-3 sm:gap-4 pt-1">
            <div className="relative w-28 sm:w-32 h-8 sm:h-9">
              <Image
                src="/trusted-center-logo.webp"
                alt="المركز السعودي للأعمال"
                fill
                className="object-contain"
              />
            </div>
            <div className="h-5 w-px bg-slate-200" />
            <div className="relative w-18 sm:w-22 h-7 sm:h-8">
              <Image
                src="/commerce.webp"
                alt="وزارة التجارة"
                fill
                className="object-contain"
              />
            </div>
          </div>

          {/* 2. الكلام المختصر (Short & concise text) */}
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-200/60">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              <span>توثيق حكومي معتمد • ساري</span>
            </div>

            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              {storeName}
            </h3>

            <p className="text-xs text-slate-500">
              مرخص ومسجل لدى المركز السعودي للأعمال ووزارة التجارة
            </p>

            {regNumber && (
              <p className="text-[11px] text-slate-400">
                رقم التوثيق / السجل: <span dir="ltr" className="font-semibold text-slate-700 tabular-nums">{regNumber}</span>
              </p>
            )}
          </div>

          {/* 3. الزرار تحت (Button at bottom) */}
          <a
            href={verifyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-2xs hover:shadow-xs mt-0.5"
          >
            <span>التحقق من التوثيق الرسمي</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </a>

        </div>

      </div>
    </section>
  );
}
