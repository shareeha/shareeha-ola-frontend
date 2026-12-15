"use client";
import Image from "next/image";
import { 
  Zap, 
  Wifi, 
  Truck, 
  ShieldCheck, 
  Headphones 
} from "lucide-react";

const trustBadges = [
  {
    icon: Zap,
    title: "تفعيل رسمي وفوري",
    description: "عبر النفاذ الوطني الموحد",
    color: "text-amber-500",
    bg: "bg-amber-50",
  },
  {
    icon: Wifi,
    title: "سرعات 5G حقيقية",
    description: "أعلى أولوية واستقرار",
    color: "text-[#02B9FA]",
    bg: "bg-sky-50",
  },
  {
    icon: Truck,
    title: "توصيل سريع للمنزل",
    description: "تغطية شاملة لكل مدن المملكة",
    color: "text-emerald-500",
    bg: "bg-emerald-50",
  },
  {
    icon: ShieldCheck,
    title: "متجر موثق ومعتمد",
    description: "المركز السعودي للأعمال",
    color: "text-[#01226B]",
    bg: "bg-blue-50",
  },
  {
    icon: Headphones,
    title: "دعم فني 24/7",
    description: "متابعة مستمرة بعد البيع",
    color: "text-indigo-500",
    bg: "bg-indigo-50",
  },
];

export default function HeroSection() {
  return (
    <section className="relative w-full pt-2 pb-4 sm:pb-8 overflow-hidden" dir="rtl">
      {/* Background Decorative Ambient Glow */}
      <div 
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[85vw] max-w-5xl h-72 sm:h-96 pointer-events-none rounded-full blur-3xl -z-10"
        style={{
          background: "radial-gradient(circle, rgba(2, 211, 255, 0.12) 0%, rgba(0, 90, 173, 0.06) 50%, rgba(255, 255, 255, 0) 80%)"
        }}
      />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        
        {/* Hero Image Container - Preserves the exact hero image required by user */}
        <div className="relative w-full overflow-hidden rounded-2xl sm:rounded-3xl shadow-xl shadow-slate-900/5 border border-slate-100 bg-white group">
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/10 via-transparent to-transparent pointer-events-none z-10" />
          <Image
            src="/Saudi Telecom SIM Ad Banner.webp"
            alt="الشريحه جوال - أفضل شرائح الاتصال والإنترنت في السعودية"
            width={1920}
            height={960}
            priority
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) calc(100vw - 48px), 1280px"
            className="w-full h-auto object-cover transition-transform duration-700 ease-out group-hover:scale-[1.01]"
          />
        </div>

        {/* Single-Line Sleek Continuous Trust Ticker - Refined compact font */}
        <div className="mt-3.5 sm:mt-5 relative w-full overflow-hidden rounded-full bg-slate-50/90 border border-slate-200/80 shadow-xs py-1.5 sm:py-2 px-3">
          {/* Subtle gradient edges for smooth fade */}
          <div className="absolute left-0 top-0 bottom-0 w-8 sm:w-16 bg-gradient-to-r from-slate-50 via-slate-50/80 to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-8 sm:w-16 bg-gradient-to-l from-slate-50 via-slate-50/80 to-transparent z-10 pointer-events-none" />

          {/* Marquee Track */}
          <div className="flex overflow-hidden" dir="ltr">
            <div className="animate-ticker-smooth flex items-center gap-6 sm:gap-8 shrink-0">
              {[...trustBadges, ...trustBadges].map((badge, idx) => {
                const Icon = badge.icon;
                return (
                  <div
                    key={idx}
                    dir="rtl"
                    className="flex items-center gap-1.5 whitespace-nowrap shrink-0 group cursor-default"
                  >
                    <div className={`w-5 h-5 rounded-md ${badge.bg} ${badge.color} flex items-center justify-center shrink-0`}>
                      <Icon className="w-3 h-3" />
                    </div>
                    <span className="text-[11px] sm:text-xs font-bold text-[#01226B]">
                      {badge.title}
                    </span>
                    <span className="text-[10px] sm:text-[11px] text-gray-400 font-medium">
                      • {badge.description}
                    </span>
                    <span className="text-slate-300 text-[10px] mr-3 sm:mr-5">✦</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}