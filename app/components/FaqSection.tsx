"use client";

import { useState } from "react";
import { HelpCircle, ChevronDown } from "lucide-react";

interface FaqItem {
  q: string;
  a: string;
}

const faqs: FaqItem[] = [
  {
    q: "هل باقات الإنترنت المفتوح تخضع لسياسة الاستخدام العادل؟",
    a: "نوفر باقات أعمال مفتوحة حقيقية 100% بدون سياسة الاستخدام العادل، تمنحك استهلاكاً غير محدود وأعلى سرعة تحميل مستمرة للبث والألعاب والعمل المكتبي طوال فترة الاشتراك.",
  },
  {
    q: "ما هي المدة المستغرقة لتوصيل الشريحة؟",
    a: "يتم تجهيز وشحن الطلبات فوراً، وتصلك الشحنة لباب بيتك خلال 24 إلى 48 ساعة داخل الرياض وجميع المدن والمحافظات الرئيسية في المملكة العربية السعودية عبر شركائنا أرامكس وأي مكان.",
  },
  {
    q: "هل الشرائح مسبقة الدفع أم مفوترة؟ وهل توجد أي التزامات؟",
    a: "جميع شرائحنا مسبقة الدفع (Prepaid) مدفوعة القيمة بالكامل مقدماً، بدون أي فواتير شهرية مفاجئة أو مديونيات أو التزامات بنكية على الإطلاق. تنتهي الخدمة بانتهاء المدة فقط.",
  },
  {
    q: "هل تدعم الشريحة شبكات الجيل الخامس 5G وأجهزة الراوتر؟",
    a: "نعم، كافة الشرائح تدعم أعلى ترددات الجيل الخامس 5G والجيل الرابع 4G LTE بأعلى سرعة متوفرة في موقعك، وتعمل بكفاءة تامة على الهواتف الذكية وأجهزة الراوتر المنزلية والمتنقلة.",
  },
  {
    q: "كيف يمكنني تجديد الباقة بعد انتهاء فترة الاشتراك؟",
    a: "يمكنك تجديد نفس الشريحة أو الترقية لباقة أخرى بكل سهولة عبر التواصل المباشر مع فريق الدعم الفني عبر الواتساب قبل أو بعد انتهاء مدة اشتراكك بأسعار التجديد المخفضة.",
  },
];

export default function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIdx((cur) => (cur === idx ? null : idx));
  };

  return (
    <section dir="rtl" className="w-full py-8 sm:py-14 bg-[#eff9fb] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-[1fr_2fr] gap-5">
        
        {/* Header */}
        <div className="text-right lg:pt-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold mb-2.5">
            <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
            <span>مركز المساعدة</span>
          </div>
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 tracking-tight">
            أسئلة شائعة
          </h2>
          <p className="text-gray-500 text-xs sm:text-sm mt-1">
            كل ما تود معرفته عن باقات الإنترنت، السرعات، التوصيل والضمان
          </p>
        </div>

        {/* Accordion List */}
        <div className="space-y-2.5 sm:space-y-3">
          {faqs.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                  isOpen
                    ? "border-[#40AFCD] bg-white shadow-2xs"
                    : "border-slate-200/90 bg-white hover:border-slate-300"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  className="w-full p-3.5 sm:p-4.5 flex items-center justify-between text-right gap-3 cursor-pointer select-none transition-colors"
                  aria-expanded={isOpen}
                >
                  <span className="text-xs sm:text-sm md:text-base font-bold text-slate-900 leading-snug">
                    {item.q}
                  </span>
                  <div
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 ${
                      isOpen
                        ? "bg-[#086a80] text-white rotate-180"
                        : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                    }`}
                  >
                    <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-3.5 pb-3.5 sm:px-4.5 sm:pb-4.5 pt-1 text-xs sm:text-[13px] text-slate-600 leading-relaxed border-t border-slate-200/60 mt-0.5">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
