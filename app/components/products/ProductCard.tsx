"use client";

import { localProductImage } from "@/app/lib/storefront";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, Check, Star, ImageIcon } from "lucide-react";
import type { Product } from "./types";
import { useCartStore } from "../../store/cartStore";
import { useCartPopupStore } from "../../store/cartPopupStore";
import { pushAddToCart } from "../../lib/gtmEvents";

const API = process.env.NEXT_PUBLIC_API_URL || "";
const resolveImgUrl = (src: string) => {
  const local = localProductImage(src);
  if (local) return local;
  if (!src) return "";
  if (src.startsWith("http")) {
    const clean = encodeURI(decodeURI(src));
    if (clean.includes("res.cloudinary.com") && clean.includes("/image/upload/") && !clean.includes("/f_auto")) {
      return clean.replace("/image/upload/", "/image/upload/f_auto,q_auto,w_600,c_limit/");
    }
    return clean;
  }
  const path = src.startsWith("/") ? src : "/" + src;
  return API ? `${API}${encodeURI(decodeURI(path))}` : encodeURI(decodeURI(path));
};
const fmt = (n: number) => n.toLocaleString("en-US");

function Riyal({ small = false }: { small?: boolean }) {
  return <Image src="/money-icon.webp" alt="ريال سعودي" width={24} height={18}
    className={small ? "inline-block w-4 h-auto align-middle" : "inline-block w-6 h-auto align-middle"} />;
}

export default function ProductCard({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
  rank?: number;
}) {
  const { name, brand, inStock } = product;

  const image = product.images?.[0] || product.image;
  const resolvedImage = image ? resolveImgUrl(image) : undefined;
  const originalPrice = product.originalPrice || product.price || 0;
  const salePrice = product.salePrice && product.salePrice > 0 ? product.salePrice : undefined;
  const hasDiscount = salePrice != null && salePrice < originalPrice;
  const displayPrice = hasDiscount ? salePrice : originalPrice;
  const discountPct = hasDiscount
    ? Math.round(((originalPrice - salePrice!) / originalPrice) * 100)
    : 0;



  const addItem = useCartStore((s) => s.addItem);
  const showPopup = useCartPopupStore((s) => s.show);
  const [loading, setLoading] = useState(false);
  const [added, setAdded] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (inStock === false || loading) return;
    setLoading(true);
    addItem(product);
    try {
      pushAddToCart({
        currency: "SAR",
        value: displayPrice ?? 0,
        items: [
          {
            item_id: product._id,
            item_name: product.name,
            price: displayPrice ?? 0,
            item_brand: product.brand,
            item_category: product.category,
            quantity: 1,
          },
        ],
      });
    } catch {}
    setLoading(false);
    setAdded(true);
    showPopup({
      id: product._id,
      name: product.name,
      image: resolvedImage ?? null,
      price: displayPrice ?? 0,
      hasDiscount,
    });
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setAdded(false), 2000);
  };

  const rating = product.rating;
  const soldOut = inStock === false;
  return (
    <article dir="rtl" className="group flex h-full flex-col rounded-xl border border-[#dcebef] bg-white overflow-hidden shadow-sm transition hover:border-[#40AFCD] hover:shadow-md">
      <Link href={"/product/" + product._id} prefetch={false} className="flex flex-1 flex-col">
        <div className="relative mb-4">
          <div className="protected-image-container relative aspect-[4/5] overflow-hidden bg-white select-none" onContextMenu={e => e.preventDefault()}>
            {resolvedImage ? (
              <Image src={resolvedImage} alt={name} fill priority={priority} draggable={false}
                sizes="(max-width: 1023px) 50vw, (max-width: 1279px) 33vw, 300px"
                className="pointer-events-none object-contain transition-transform duration-300 group-hover:scale-[1.02]" />
            ) : <ImageIcon className="absolute inset-0 m-auto text-slate-400" />}
          </div>
          {brand && <span className="absolute right-1 -bottom-2 rounded-full bg-[#076e85] px-2 py-0.5 text-[10px] font-bold text-white sm:text-xs">{brand}</span>}
          {rating && rating.count > 0 && rating.average > 0 && (
            <span dir="ltr" className="absolute -bottom-2 left-1 flex items-center gap-1 rounded-full border border-amber-300 bg-white px-2 text-xs font-bold">
              <Star size={13} className="fill-amber-400 text-amber-400" />{rating.average.toFixed(1)}
            </span>
          )}
        </div>
        <h3 className="mx-2 sm:mx-3 mb-3 line-clamp-2 min-h-10 text-xs font-semibold leading-5 text-[#1B2026] group-hover:text-[#076e85] sm:min-h-12 sm:text-sm sm:leading-6">{name}</h3>
      </Link>
      <div className="mt-auto px-2 pb-2 sm:px-3 sm:pb-3 flex items-end justify-between gap-1">
        <div className="min-w-0">
          <div className={hasDiscount ? "text-rose-700" : "text-[#076e85]"}>
            <strong className="text-base sm:text-xl">{fmt(displayPrice)}</strong><Riyal />
          </div>
          {hasDiscount && <div className="mt-1 flex flex-wrap items-center gap-1 text-[10px] sm:text-xs">
            <del className="text-slate-500">{fmt(originalPrice)}<Riyal small /></del>
            <span dir="ltr" className="rounded-full bg-rose-50 px-1.5 font-bold text-rose-700">-{discountPct}%</span>
          </div>}
          {soldOut && <p className="text-xs text-slate-600">نفدت الكمية</p>}
        </div>
        <button type="button" onClick={handleAddToCart} disabled={soldOut || loading}
          aria-label={(soldOut ? "نفدت الكمية " : added ? "تمت الإضافة " : "أضف إلى السلة ") + name}
          className="grid size-11 shrink-0 place-items-center rounded-xl border border-[#cfe7ee] bg-white text-[#076e85] shadow-md transition hover:bg-[#076e85] hover:text-white disabled:opacity-40">
          {added ? <Check size={21} /> : <ShoppingBag size={21} />}
        </button>
      </div>
    </article>
  );
}
