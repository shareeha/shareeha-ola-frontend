import Image from "next/image";
import { ArrowLeft, Radio } from "lucide-react";
import Link from "next/link";

interface PartnerLogo {
  name: string;
  slug: string;
  logo: string;
  label: string;
  color: string;
}

const partners: PartnerLogo[] = [
  {
    name: "STC",
    slug: "/stc",
    logo: "/stc.webp",
    label: "STC", color: "#6422a6",
  },
  {
    name: "Mobily",
    slug: "/mobily",
    logo: "/mobilay.webp",
    label: "موبايلي", color: "#009bd8",
  },
  {
    name: "Zain",
    slug: "/zain",
    logo: "/zein.webp",
    label: "زين", color: "#69af35",
  },
  {
    name: "Virgin Mobile",
    slug: "/virgin",
    logo: "/vergin.webp",
    label: "فيرجن", color: "#ea3038",
  },
  {
    name: "Salam",
    slug: "/salam",
    logo: "/sslam.webp",
    label: "سلام", color: "#00af87",
  },
];

export default function PartnersSection() {
  return (
    <section dir="rtl" aria-labelledby="network-picker" className="mx-auto max-w-7xl px-3 py-6 sm:px-6 lg:px-8 lg:py-9">
      <div className="mb-5 flex items-center justify-between gap-2">
        <h2 id="network-picker" className="flex items-center gap-2 text-xl font-black text-[#1B2026] sm:text-3xl">
          <Radio className="size-6 text-[#07819b] sm:size-8" aria-hidden />
          اختر شبكتك
        </h2>
        <Link href="/all-products" prefetch={false} className="flex items-center gap-1.5 rounded-full bg-[#10ACD2] px-3 py-2 text-xs font-bold text-[#1B2026] transition hover:bg-[#40AFCD] sm:px-4 sm:text-sm">
          كل الباقات <ArrowLeft size={15} aria-hidden />
        </Link>
      </div>
      <div className="grid grid-cols-5 gap-1 rounded-[24px] bg-gradient-to-b from-[#edf9fc] to-[#f8fcfd] px-1.5 py-4 sm:gap-4 sm:px-6 sm:py-6">
        {partners.map(p => (
          <Link key={p.slug} href={p.slug} prefetch={false} aria-label={"باقات " + p.label}
            className="group flex min-w-0 flex-col items-center gap-2 rounded-2xl focus-visible:outline-2 focus-visible:outline-[#08758c] sm:gap-3">
            <span style={{background: "linear-gradient(145deg," + p.color + ", " + p.color + "25 75%)"}}
              className="aspect-square w-[92%] max-w-[112px] rounded-full p-[2px] shadow-[0_5px_14px_#1338490c] transition-transform group-hover:-translate-y-1 group-active:scale-95 motion-reduce:transition-none">
              <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-white p-[12%]">
                <Image src={p.logo} alt={p.name} width={112} height={112} className="size-full object-contain" />
              </span>
            </span>
            <span className="text-[11px] font-bold text-[#1B2026] group-hover:text-[#08758c] min-[375px]:text-xs sm:text-base">{p.label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
