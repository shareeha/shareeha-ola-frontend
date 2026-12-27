"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import type { Product } from "../../../components/products/types";
import { fmt } from "./productUtils";

interface Props {
  product: Product;
  qty: number;
  setQty: React.Dispatch<React.SetStateAction<number>>;
  addedToCart: boolean;
  onAddToCart: () => void;
}

export default function ProductMobileBar({product, qty, setQty, addedToCart, onAddToCart}: Props) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const update = () => setVisible(window.scrollY > 100);
    update();
    window.addEventListener("scroll", update, {passive: true});
    return () => window.removeEventListener("scroll", update);
  }, []);
  const original = product.originalPrice || product.price || 0;
  const price = product.salePrice && product.salePrice > 0 && product.salePrice < original ? product.salePrice : original;
  const soldOut = product.inStock === false;
  if (!visible) return null;
  return (
    <div dir="rtl" role="group" aria-label="الشراء السريع" className="product-quick-bar fixed inset-x-0 bottom-0 z-[60] border-t border-[#eee] bg-white px-[11px] pt-2 pb-[calc(9px+env(safe-area-inset-bottom))] shadow-[0_-3px_12px_#00000009] lg:hidden">
      <div className="mb-2 flex min-h-9 items-center justify-between gap-2">
        <div aria-live="polite" className="flex flex-wrap items-center gap-1.5 text-[13px]">
          <strong className="inline-flex items-center gap-0.5 font-extrabold text-[#c8102e]">
            {fmt(price * qty)}
            <Image src="/money-icon.webp" alt="ريال سعودي" width={16} height={15} style={{filter:"brightness(0) saturate(100%) invert(15%) sepia(92%) saturate(4150%) hue-rotate(342deg) brightness(86%)"}}/>
          </strong>
          {price < original && <del className="inline-flex items-center gap-0.5 text-xs text-gray-500">
            {fmt(original * qty)}<Image src="/money-icon.webp" alt="ريال سعودي" width={15} height={14} className="opacity-60"/>
          </del>}
        </div>
        {!soldOut && <div className="flex shrink-0 items-center rounded-[9px] border border-[#ddd] text-sm text-[#252525] [&>button]:grid [&>button]:size-[34px] [&>button]:place-items-center">
          <button aria-label="زيادة كمية الشريط" onClick={() => setQty(q => q + 1)}><Plus size={18} strokeWidth={1.5}/></button>
          <span className="min-w-7 text-center">{qty}</span>
          <button aria-label="تقليل كمية الشريط" disabled={qty <= 1} className="disabled:opacity-50" onClick={() => setQty(q => Math.max(1,q - 1))}><Minus size={18} strokeWidth={1.5}/></button>
        </div>}
      </div>
      <button disabled={soldOut || addedToCart} onClick={onAddToCart} className="flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-[#508faa] text-[13px] font-semibold text-white disabled:bg-slate-500">
        <ShoppingBag size={17}/>{soldOut ? "نفدت الكمية" : addedToCart ? "تمت الإضافة" : "إضافة للسلة"}
      </button>
    </div>
  );
}
