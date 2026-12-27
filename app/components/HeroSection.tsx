import Image from "next/image";

export default function HeroSection() {
  return (
    <section className="bg-gradient-to-b from-[#e8f8fb] to-white pt-4 sm:pt-6">
      <h1 className="sr-only">بندا لشرائح الاتصال وباقات الإنترنت</h1>
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        

        <div className="relative w-full overflow-hidden rounded-2xl sm:rounded-3xl shadow-xl shadow-slate-900/5 border border-slate-100 bg-white group">

          <Image
            src="/banda-year.webp"
            alt="بندا | إنترنت stc لامحدود 5G لمدة سنة بـ 1299 ريال"
            width={1672}
            height={941}
            priority
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) calc(100vw - 48px), 1280px"
            unoptimized className="w-full h-auto"
          />
          <Image src="/banda.svg" width={150} height={120} alt=""
            className="absolute top-[2%] right-[4%] w-[10%] h-auto rounded-md sm:rounded-xl bg-white p-[0.7%]"
          />
        </div>
      </div>
    </section>
  );
}
