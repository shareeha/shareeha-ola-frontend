"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { Product } from "./products/types";
import ProductCard from "./products/ProductCard";
type BrandSection = {
  brand: string;
  products: Product[];
  bannerImages?: string[];
};

function CollectionTitle({ title, href }: { title: string; href: string }) {
  return (
    <div className="mb-5 flex items-center justify-between gap-2 sm:mb-7">
      <h2 className="border-r-4 border-[#10ACD2] pr-3 text-xl font-black text-[#1B2026] sm:text-3xl">{title}</h2>
      <Link href={href} prefetch={false} className="flex shrink-0 items-center gap-2 rounded-full bg-[#10ACD2] px-4 py-2 text-xs font-bold text-[#1B2026] transition hover:bg-[#40AFCD] sm:text-sm">
        عرض الكل <ArrowLeft size={16} />
      </Link>
    </div>
  );
}

export function LiveBrands({ initial }: { initial: BrandSection[] }) {
  const sections = initial;
  if (sections.length === 0) return null;

  return (
    <>
      {sections.map((sec, idx) => {
        const targetHref = `/all-products?brand=${encodeURIComponent(sec.brand)}`;

        return (
          <section
            key={sec.brand}
            dir="rtl"
            className={`w-full py-7 sm:py-11 ${
              idx % 2 === 1 ? "bg-[#f2fafc]" : "bg-white"
            }`}
          >
            <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">

              <CollectionTitle title={sec.brand} href={targetHref} />
              {sec.bannerImages?.length ? (
                <div className="mb-5 flex gap-3 overflow-x-auto snap-x snap-mandatory">
                  {sec.bannerImages.map((url, i) => (
                    <Link key={url + i} href={targetHref} prefetch={false} className="block w-full shrink-0 snap-start">
                      {/* Uploaded banners have variable aspect ratios. */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt={`عروض ${sec.brand}`} loading="lazy" decoding="async"
                        className="w-full max-h-80 rounded-2xl object-contain" />
                    </Link>
                  ))}
                </div>
              ) : null}
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
                {sec.products.map((p) => (
                  <ProductCard key={p._id} product={p} priority={false} />
                ))}
              </div>

            </div>
          </section>
        );
      })}
    </>
  );
}

export function LiveFeatured({ initial }: { initial: Product[] }) {
  const products = initial;
  if (products.length === 0) return null;

  return (
    <section dir="rtl" className="w-full py-7 sm:py-11 bg-[#f2fafc]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">

        <CollectionTitle title="الأكثر طلباً" href="/all-products" />
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
          {products.map((p, i) => (
            <ProductCard key={p._id} product={p} priority={false} rank={i + 1} />
          ))}
        </div>

      </div>
    </section>
  );
}
