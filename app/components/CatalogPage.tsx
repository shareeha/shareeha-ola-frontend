import Link from "next/link";
import { LayoutGrid, CardSim, Router, ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";

const categories = {
  all: { title: "جميع المنتجات", href: "/all-products", icon: LayoutGrid },
  sim: { title: "شرائح إلكترونية", href: "/sim-cards", icon: CardSim },
  routers: { title: "راوترات", href: "/routers", icon: Router },
};
const networks = ["STC", "موبايلي", "زين", "سلام موبايل", "Virgin Mobile"];

export default function CatalogPage({ section, count, brand = "", children }: {
  section: keyof typeof categories;
  count: number;
  brand?: string;
  children: ReactNode;
}) {
  const current = categories[section];
  const Icon = current.icon;
  const title = brand ? "منتجات " + brand : current.title;
  return (
    <main dir="rtl" className="min-h-[70vh] mx-auto max-w-7xl px-3 pb-12 pt-4 text-[#1B2026] sm:px-6 lg:px-8">
      <nav aria-label="مسار الصفحة" className="mb-4 flex items-center gap-1.5 text-xs text-slate-500">
        <Link href="/" className="hover:underline">الرئيسية</Link><ChevronLeft size={14}/>
        <span className="truncate">{title}</span>
      </nav>
      <header className="relative isolate overflow-hidden rounded-3xl border border-[#d0edf3] bg-gradient-to-l from-[#e5f8fc] to-[#f5fcfd] px-4 py-5 sm:p-8">
        <Icon aria-hidden className="absolute -left-5 -top-5 -z-10 size-36 -rotate-12 text-[#10acd2]/10 sm:size-52" strokeWidth={1.2}/>
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#10ACD2] sm:size-14"><Icon size={25}/></span>
          <div className="min-w-0">
            <h1 className="break-words text-xl font-extrabold sm:text-3xl">{title}</h1>
            <p className="mt-1 text-xs font-semibold text-[#086c80]">عدد المنتجات {count}</p>
          </div>
        </div>
      </header>
      <nav aria-label="أقسام المتجر" className="my-5 flex gap-1 border-b border-slate-200 sm:gap-6">
        {Object.entries(categories).map(([key, item]) => (
          <Link key={key} prefetch={false} href={item.href} aria-current={section === key ? "page" : undefined}
            className={"flex-1 whitespace-nowrap border-b-[3px] px-1 py-3 text-center text-xs font-bold sm:flex-none sm:px-4 sm:text-base " +
            (section === key ? "border-[#10ACD2] text-[#086c80]" : "border-transparent text-slate-600 hover:text-[#086c80]")}>
            {item.title}
          </Link>
        ))}
      </nav>
      {section === "all" && <nav aria-label="تصفية حسب الشبكة" className="mb-6 flex flex-wrap gap-2">
        {["", ...networks].map(name => (
          <Link key={name} prefetch={false} href={name ? "/all-products?brand=" + encodeURIComponent(name) : "/all-products"}
            aria-current={name === brand ? "true" : undefined}
            className={"rounded-full border px-3 py-2 text-xs font-bold sm:px-5 sm:text-sm " +
            (name === brand ? "border-[#10ACD2] bg-[#10ACD2] text-[#1B2026]" : "border-[#d6e6eb] hover:bg-[#edf9fb]")}>
            {name || "كل الشبكات"}
          </Link>
        ))}
      </nav>}
      {children}
    </main>
  );
}
