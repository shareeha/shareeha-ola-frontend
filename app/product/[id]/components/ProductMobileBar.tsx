"use client";

import { motion } from "framer-motion";
import { ShoppingCart, Check, Zap } from "lucide-react";
import type { Product } from "../../../components/products/types";
import { fmt } from "./productUtils";

interface ProductMobileBarProps {
  product: Product;
  addedToCart: boolean;
  onAddToCart: () => void;
  onDirectCheckout: () => void;
}

export default function ProductMobileBar({
  product,
  addedToCart,
  onAddToCart,
  onDirectCheckout,
}: ProductMobileBarProps) {
  const originalPrice = product.originalPrice || product.price || 0;
  const salePrice = product.salePrice && product.salePrice > 0 ? product.salePrice : undefined;
  const finalPrice = salePrice != null && salePrice < originalPrice ? salePrice : originalPrice;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-40 lg:hidden border-t border-slate-200/90 bg-white/95 backdrop-blur-xl shadow-[0_-8px_30px_rgba(0,0,0,0.08)]"
      dir="rtl"
    >
      <div className="max-w-xl mx-auto px-3.5 py-2.5 flex items-center justify-between gap-3">
        
        {/* السعر والضريبة */}
        <div className="flex flex-col min-w-0">
          <span className="text-[10px] text-slate-500 font-medium truncate max-w-[110px]">
            {product.name}
          </span>
          <div className="flex items-baseline gap-1">
            <span className="text-lg font-black text-slate-900 font-mono tabular-nums">
              {fmt(finalPrice)}
            </span>
            <span className="text-[11px] font-black text-[#4f2892]">
              ريال
            </span>
          </div>
          <span className="text-[9px] text-slate-400 font-medium leading-none">
            شامل الضريبة
          </span>
        </div>

        {/* الزرارين: أضف للسلة + شراء مباشر */}
        <div className="flex items-center gap-1.5 shrink-0">
          {product.inStock === false ? (
            <div className="px-3.5 py-2 rounded-xl bg-slate-100 text-slate-400 text-xs font-bold select-none">
              نفذت الكمية
            </div>
          ) : (
            <>
              {/* 1. أضف للسلة */}
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={onAddToCart}
                className={`flex items-center justify-center gap-1 px-3 py-2 rounded-xl font-bold text-xs transition-all shadow-xs cursor-pointer ${
                  addedToCart
                    ? "bg-emerald-600 text-white"
                    : "bg-[#4f2892] hover:bg-[#3f1d77] text-white"
                }`}
              >
                {addedToCart ? (
                  <>
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>تمت الإضافة</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-3.5 h-3.5 stroke-[2.2]" />
                    <span>السلة</span>
                  </>
                )}
              </motion.button>

              {/* 2. شراء مباشر */}
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={onDirectCheckout}
                className="flex items-center justify-center gap-1 px-3.5 py-2 rounded-xl font-black text-xs bg-[#01226B] hover:bg-[#005AAD] text-white shadow-xs cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5 text-[#02D3FF] fill-[#02D3FF]" />
                <span>شراء مباشر</span>
              </motion.button>
            </>
          )}
        </div>

      </div>
    </div>
  );
}
