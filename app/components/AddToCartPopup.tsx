"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { IoCartOutline, IoCheckmarkCircle } from "react-icons/io5";
import { useCartPopupStore } from "../store/cartPopupStore";

const DURATION = 3800; // ms

const fmt = (n: number) => n.toLocaleString("en-US");

export default function AddToCartPopup() {
  const { visible, product, triggerKey, hide } = useCartPopupStore();
  const router = useRouter();

  // progress: 1 → 0
  const [progress, setProgress] = useState(1);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);

  const clearAll = useCallback(() => {
    if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null; }
    if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
  }, []);

  // Every time triggerKey changes (new product added), restart timer + progress
  useEffect(() => {
    if (!visible) return;
    clearAll();
    setProgress(1);
    startRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startRef.current;
      const remaining = Math.max(0, 1 - elapsed / DURATION);
      setProgress(remaining);
      if (remaining > 0) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);

    timerRef.current = setTimeout(() => {
      hide();
    }, DURATION);

    return clearAll;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerKey, visible]);

  // Cleanup on unmount
  useEffect(() => () => clearAll(), [clearAll]);

  const handleCheckout = () => {
    if (product) {
      sessionStorage.setItem("checkout_single_product_id", product.id);
    }
    hide();
    window.scrollTo(0, 0);
    router.push("/checkout");
  };
  const handleCart = () => { hide(); window.scrollTo(0, 0); router.push("/cart"); };

  return (
    <AnimatePresence>
      {visible && product && (
        <motion.div
          key="cart-popup"
          role="dialog"
          aria-label="تمت إضافة المنتج إلى السلة"
          aria-live="polite"
          initial={{ opacity: 0, x: -40, y: -8, scale: 0.94 }}
          animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
          exit={{ opacity: 0, x: -30, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 380, damping: 30 }}
          className="fixed top-[72px] left-3 z-[9999] w-[calc(100vw-24px)] max-w-[340px] bg-white rounded-2xl overflow-hidden shadow-xl border border-slate-200/90"
        >
          {/* ── Progress bar ── */}
          <div className="h-1 w-full bg-slate-100 overflow-hidden">
            <motion.div
              className="h-full origin-left"
              style={{
                background: "linear-gradient(90deg, #01226B, #005AAD)",
                scaleX: progress,
                transformOrigin: "left",
              }}
              transition={{ duration: 0 }}
            />
          </div>

          {/* ── Header ── */}
          <div className="flex items-center gap-2 px-4 pt-3 pb-2" dir="rtl">
            <IoCheckmarkCircle size={18} className="text-emerald-600 shrink-0" />
            <span className="text-xs sm:text-sm font-black text-slate-900">تمت الإضافة إلى سلة التسوق</span>
          </div>

          {/* ── Divider ── */}
          <div className="h-px bg-slate-100 mx-4" />

          {/* ── Product row ── */}
          <div className="flex items-center gap-3 px-4 py-3" dir="rtl">
            {/* Image */}
            <motion.div
              key={product.id + "-img"}
              initial={{ scale: 1.15, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 320, damping: 22, delay: 0.05 }}
              className="w-14 h-14 rounded-xl border border-slate-100 bg-slate-50 overflow-hidden shrink-0 flex items-center justify-center relative"
            >
              {product.image ? (
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  className="object-cover w-full h-full"
                  unoptimized
                />
              ) : (
                <span className="text-2xl">📦</span>
              )}
            </motion.div>

            <motion.div
              key={product.id + "-info"}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.08, duration: 0.22 }}
              className="flex flex-col gap-0.5 min-w-0"
            >
              <p className="text-xs sm:text-[13px] font-bold text-slate-900 line-clamp-2 leading-snug">
                {product.name}
              </p>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="text-sm sm:text-base font-black text-slate-900 tabular-nums leading-none">
                  {fmt(product.price)}
                </span>
                <span className="text-xs font-black text-[#4f2892]">
                  ريال
                </span>
              </div>
            </motion.div>
          </div>

          {/* ── Buttons ── */}
          <div className="flex gap-2 px-4 pb-3.5" dir="rtl">
            {/* Primary: Checkout */}
            <button
              onClick={handleCheckout}
              aria-label="إتمام الطلب"
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-white text-xs font-black bg-[#01226B] hover:bg-[#005AAD] transition-all cursor-pointer shadow-xs"
            >
              <IoCheckmarkCircle size={14} />
              <span>إتمام الطلب</span>
            </button>

            {/* Secondary: Cart */}
            <button
              onClick={handleCart}
              aria-label="عرض السلة"
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-[#01226B] text-xs font-black bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors cursor-pointer"
            >
              <IoCartOutline size={14} />
              <span>عرض السلة</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
