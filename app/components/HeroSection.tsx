"use client";

import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";

const banners = [
  { src: "/banda-year.webp", alt: "إنترنت STC لامحدود 5G لمدة سنة بـ 1299 ريال" },
  { src: "/عرض زين_ إنترنت 5G لامحدود.webp", alt: "عرض زين إنترنت 5G لامحدود" },
];

export default function HeroSection() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActive(i => (i + 1) % banners.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [playing]);

  return (
    <section aria-label="عروض بنده للشرايح" className="bg-gradient-to-b from-[#e8f8fb] to-white pt-4 sm:pt-6">
      <h1 className="sr-only">بنده للشرايح لشرائح الاتصال وباقات الإنترنت</h1>
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="relative aspect-[1672/941] overflow-hidden rounded-2xl sm:rounded-3xl shadow-xl shadow-slate-900/5 border border-slate-100 bg-white">
          {banners.map((banner, i) => (
            <Image key={banner.src} {...banner} aria-hidden={active !== i}
              width={1672} height={941} priority={i === 0} unoptimized
              className={"absolute inset-0 size-full object-contain transition-opacity duration-700 motion-reduce:transition-none " + (active === i ? "opacity-100" : "opacity-0")}
            />
          ))}
          <Image src="/banda.svg" width={150} height={120} alt=""
            className={`absolute top-[2%] right-[4%] w-[10%] h-auto rounded-md sm:rounded-xl bg-white p-[0.7%] transition-opacity duration-700 motion-reduce:transition-none ${active === 0 ? "opacity-100" : "opacity-0"}`}
          />
        </div>
        <div dir="rtl" className="mt-2 flex items-center justify-center">
          {banners.map((banner, i) => (
            <button key={banner.src} type="button" aria-label={i === 0 ? "عرض STC" : "عرض زين"}
              aria-pressed={active === i} onClick={() => { setPlaying(false); setActive(i); }}
              className="grid h-8 min-w-8 place-items-center">
              <span className={"block h-2 rounded-full transition-all " + (active === i ? "w-7 bg-[#08758c]" : "w-2 bg-slate-300")}/>
            </button>
          ))}
          <button type="button" aria-label={playing ? "إيقاف تبديل العروض" : "تشغيل تبديل العروض"}
            onClick={() => setPlaying(p => !p)} className="grid size-8 place-items-center rounded-full text-[#08758c] hover:bg-cyan-50">
            {playing ? <Pause size={14}/> : <Play size={14}/>}
          </button>
        </div>
      </div>
    </section>
  );
}
