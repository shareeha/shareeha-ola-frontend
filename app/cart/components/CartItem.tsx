"use client";

import Image from "next/image";
import Link from "next/link";
import { Plus, Minus, Trash2 } from "lucide-react";
import type { Product } from "../../components/products/types";

const fmt = (n: number) => n.toLocaleString("en-US");
const API = process.env.NEXT_PUBLIC_API_URL || "";
const resolveImg = (src?: string | null) => {
  if (!src) return "";
  if (src.startsWith("http")) return encodeURI(decodeURI(src));
  const path = src.startsWith("/") ? src : "/" + src;
  return API ? `${API}${encodeURI(decodeURI(path))}` : encodeURI(decodeURI(path));
};

interface CartItemProps {
  product: Product;
  qty: number;
  onUpdateQty: (id: string, qty: number) => void;
  onRemove: (id: string) => void;
}

export default function CartItem({ product, qty, onUpdateQty, onRemove }: CartItemProps) {
  const originalPrice = product.originalPrice || product.price || 0;
  const salePrice = product.salePrice && product.salePrice > 0 ? product.salePrice : undefined;
  const hasDiscount = salePrice != null && salePrice < originalPrice;
  const itemUnitPrice = hasDiscount ? salePrice! : originalPrice;
  const itemTotalPrice = itemUnitPrice * qty;
  const discountPct = hasDiscount
    ? Math.round(((originalPrice - salePrice!) / originalPrice) * 100)
    : product.discountPercent || 0;

  const rawImg = product.images?.[0] || product.image;
  const imgUrl = rawImg ? resolveImg(rawImg) : "";

  return (
    <div className="group relative rounded-2xl sm:rounded-3xl border border-slate-200/90 hover:border-[#02B9FA]/50 transition-all duration-300 p-3 sm:p-4 bg-white shadow-xs hover:shadow-md">
      <div className="flex items-center gap-3 sm:gap-4">
        
        {/* Product Image */}
        <Link
          href={`/product/${product._id}`}
          prefetch={false}
          className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl sm:rounded-2xl overflow-hidden shrink-0 border border-slate-200/80 bg-slate-50 group-hover:opacity-95 transition-opacity"
        >
          {imgUrl ? (
            <Image
              src={imgUrl}
              alt={product.name}
              fill
              className="object-cover w-full h-full transform group-hover:scale-105 transition-transform duration-500 ease-out"
              sizes="96px"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-2xl select-none bg-slate-50">
              📱
            </div>
          )}

          {/* Discount Pill on image */}
          {hasDiscount && (
            <span className="absolute top-1 right-1 text-[9px] font-black text-white px-1.5 py-0.5 rounded-md bg-rose-500 shadow-2xs">
              -{discountPct}%
            </span>
          )}
        </Link>

        {/* Product Info & Controls */}
        <div className="flex-1 min-w-0 flex flex-col justify-between self-stretch py-0.5">
          
          {/* Top Row: Title + Delete Button */}
          <div className="flex items-start justify-between gap-2">
            <div>
              {product.brand && (
                <span className="text-[10px] font-bold text-[#005AAD] block mb-0.5">
                  {product.brand}
                </span>
              )}
              <Link
                href={`/product/${product._id}`}
                prefetch={false}
                className="text-xs sm:text-[13px] font-bold text-slate-900 leading-snug line-clamp-2 hover:text-[#005AAD] transition-colors"
              >
                {product.name}
              </Link>
            </div>

            {/* Trash Delete Button */}
            <button
              onClick={() => onRemove(product._id)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all shrink-0 cursor-pointer"
              title="حذف من السلة"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          {/* Bottom Row: Price & Quantity Stepper */}
          <div className="flex items-center justify-between gap-2 mt-2 pt-1 border-t border-slate-100">
            
            {/* Price Display */}
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-base sm:text-lg font-black text-slate-900 tabular-nums">
                  {fmt(itemTotalPrice)}
                </span>
                <span className="text-xs font-black text-[#4f2892]">
                  ريال
                </span>
              </div>
              
              {hasDiscount && (
                <div className="relative inline-block mt-0.5">
                  <span className="text-[10px] sm:text-[11px] text-slate-400 font-semibold tabular-nums">
                    {fmt(originalPrice * qty)} ريال
                  </span>
                  <span 
                    className="absolute inset-x-[-2px] top-1/2 -translate-y-1/2 h-[1px] bg-red-500 transform -rotate-6 pointer-events-none" 
                    aria-hidden="true"
                  />
                </div>
              )}
            </div>

            {/* Quantity Stepper */}
            <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50/80 p-0.5 shadow-2xs h-8 sm:h-9">
              <button
                onClick={() => onUpdateQty(product._id, qty - 1)}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 hover:bg-white hover:shadow-2xs active:scale-95 transition-all cursor-pointer"
                title="تقليل الكمية"
              >
                <Minus className="w-3 h-3" />
              </button>
              
              <span className="w-8 text-center text-xs sm:text-sm font-bold text-slate-900 font-mono">
                {qty}
              </span>

              <button
                onClick={() => onUpdateQty(product._id, qty + 1)}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 hover:bg-white hover:shadow-2xs active:scale-95 transition-all cursor-pointer"
                title="زيادة الكمية"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
