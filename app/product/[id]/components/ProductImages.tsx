"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ShieldCheck, 
  Truck, 
  Lock, 
  ChevronLeft, 
  ChevronRight, 
  Maximize2, 
  X 
} from "lucide-react";
import type { Product } from "../../../components/products/types";
import { resolveImgUrl, getOperatorInfo } from "./productUtils";

interface ProductImagesProps {
  product: Product;
  images: string[];
}

export default function ProductImages({ product, images: rawImages }: ProductImagesProps) {
  const images = (rawImages || []).map((img) => resolveImgUrl(img)).filter(Boolean);
  const [selected, setSelected] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const touchStart = useRef(0);

  const operator = getOperatorInfo(product.brand, product.name);
  const originalPrice = product.originalPrice || product.price || 0;
  const salePrice = product.salePrice && product.salePrice > 0 ? product.salePrice : undefined;
  const hasDiscount = salePrice != null && salePrice < originalPrice;
  const discountPct = hasDiscount
    ? Math.round(((originalPrice - salePrice!) / originalPrice) * 100)
    : product.discountPercent || 0;

  const currentImg = images[selected] || resolveImgUrl(product.image);

  const nextImage = () => {
    if (images.length > 1) {
      setSelected((prev) => (prev + 1) % images.length);
    }
  };

  const prevImage = () => {
    if (images.length > 1) {
      setSelected((prev) => (prev - 1 + images.length) % images.length);
    }
  };

  return (
    <div className="flex flex-col gap-4 lg:sticky lg:top-24">
      
      {/* ── Main Showcase Stage - الصورة بعرض الكارد كلو ── */}
      <div className="relative w-full aspect-[4/3] rounded-3xl bg-slate-50 border border-slate-200/90 shadow-sm overflow-hidden group select-none">
        
        {/* Floating Operator Badge (Top Right) */}
        {operator.logo || operator.name ? (
          <div className="absolute top-3.5 right-3.5 z-20 flex items-center gap-1.5">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/80 shadow-xs">
              {operator.logo ? (
                <div className="relative w-12 h-5 sm:w-14 sm:h-6 flex items-center justify-center">
                  <Image
                    src={operator.logo}
                    alt={operator.name}
                    fill
                    className="object-contain"
                    sizes="60px"
                  />
                </div>
              ) : (
                <span className="text-xs font-black text-[#01226B]">
                  {operator.name}
                </span>
              )}
            </div>
          </div>
        ) : null}

        {/* Floating Discount Badge (Top Left) */}
        {hasDiscount && (
          <div className="absolute top-3.5 left-3.5 z-20">
            <span className="inline-flex items-center gap-1 text-xs sm:text-[13px] font-black px-2.5 py-1 rounded-full bg-rose-500 text-white shadow-xs tracking-wide">
              <span>-{discountPct}%</span>
            </span>
          </div>
        )}

        {/* Floating Stock Status & Zoom (Bottom) */}
        <div className="absolute bottom-3.5 right-3.5 left-3.5 z-20 flex items-center justify-between pointer-events-none">
          {product.inStock !== false ? (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-md text-emerald-700 text-[11px] font-bold border border-emerald-200/80 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>متوفر في المخزون</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-md text-rose-700 text-[11px] font-bold border border-rose-200/80 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              <span>نفذت الكمية</span>
            </div>
          )}

          {/* Lightbox Trigger */}
          <button
            onClick={() => setIsZoomOpen(true)}
            className="pointer-events-auto p-2 rounded-xl bg-white/95 backdrop-blur-md text-slate-700 hover:text-[#01226B] hover:bg-white border border-slate-200/80 shadow-xs transition-all cursor-pointer"
            title="تكبير الصورة"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>

        {/* Image Display - بعرض الكارد بالكامل بدون فراغات داخلية */}
        <div
          className="relative w-full h-full cursor-pointer"
          onClick={() => setIsZoomOpen(true)}
          onTouchStart={(e) => {
            touchStart.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            const diff = touchStart.current - e.changedTouches[0].clientX;
            if (Math.abs(diff) > 40 && images.length > 1) {
              if (diff > 0) nextImage();
              else prevImage();
            }
          }}
        >
          <AnimatePresence mode="wait">
            {currentImg ? (
              <motion.div
                key={selected}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="protected-image-container relative w-full h-full select-none"
              >
                <Image
                  src={currentImg}
                  alt={product.name}
                  fill
                  className="object-cover w-full h-full transform group-hover:scale-105 transition-transform duration-500 ease-out pointer-events-none select-none"
                  priority
                  sizes="(max-width: 1024px) 100vw, 550px"
                  draggable={false}
                />
                {/* طبقة حماية شفافة تمنع الحفظ المباشر */}
                <div 
                  className="absolute inset-0 z-10 bg-transparent select-none" 
                  onContextMenu={(e) => e.preventDefault()} 
                />
                {/* علامة مائية هادئة لحفظ حقوق المتجر في لقطات الشاشة */}
                <div className="absolute bottom-2 left-2 z-10 pointer-events-none select-none opacity-40">
                  <span className="text-[10px] sm:text-[11px] font-mono font-bold text-slate-700 bg-white/80 backdrop-blur-xs px-2 py-0.5 rounded-md border border-slate-200/60 shadow-2xs">
                    shareehapro.com
                  </span>
                </div>
              </motion.div>
            ) : (
              <div className="flex flex-col items-center justify-center w-full h-full gap-2 text-slate-400 bg-slate-50">
                <span className="text-4xl">📱</span>
                <span className="text-xs font-semibold">صورة الباقة غير متوفرة</span>
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Carousel Next / Prev Controls */}
        {images.length > 1 && (
          <>
            <button
              onClick={(e) => {
                e.stopPropagation();
                nextImage();
              }}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/95 hover:bg-white text-slate-700 shadow-md flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 sm:opacity-90 cursor-pointer"
              title="الصورة التالية"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                prevImage();
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/95 hover:bg-white text-slate-700 shadow-md flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 sm:opacity-90 cursor-pointer"
              title="الصورة السابقة"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}

      </div>

      {/* ── Thumbnails Strip ── */}
      {images.length > 1 && (
        <div className="flex items-center gap-2.5 overflow-x-auto scrollbar-hide py-1">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setSelected(idx)}
              className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-slate-50 border transition-all overflow-hidden shrink-0 cursor-pointer ${
                selected === idx
                  ? "border-[#02B9FA] ring-2 ring-[#02B9FA]/30 shadow-xs scale-[1.02]"
                  : "border-slate-200/80 opacity-70 hover:opacity-100 hover:border-slate-300"
              }`}
            >
              <Image
                src={img}
                alt=""
                fill
                className="object-cover w-full h-full"
                sizes="80px"
              />
            </button>
          ))}
        </div>
      )}

      {/* ── Trust & Delivery Highlights Under Image (بدون أي تفعيل أو قسط) ── */}
      <div className="grid grid-cols-3 gap-2 p-3 sm:p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80 text-center">
        <div className="flex flex-col items-center gap-1">
          <div className="w-8 h-8 rounded-xl bg-sky-50 text-[#02B9FA] flex items-center justify-center">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <span className="text-[11px] font-bold text-[#01226B]">ضمان معتمد</span>
          <span className="text-[9.5px] text-slate-500 font-medium leading-none">طوال فترة الاشتراك</span>
        </div>

        <div className="flex flex-col items-center gap-1 border-x border-slate-200/80">
          <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center">
            <Truck className="w-4 h-4" />
          </div>
          <span className="text-[11px] font-bold text-[#01226B]">توصيل سريع</span>
          <span className="text-[9.5px] text-slate-500 font-medium leading-none">لكافة مدن المملكة</span>
        </div>

        <div className="flex flex-col items-center gap-1">
          <div className="w-8 h-8 rounded-xl bg-purple-50 text-[#4f2892] flex items-center justify-center">
            <Lock className="w-4 h-4" />
          </div>
          <span className="text-[11px] font-bold text-[#01226B]">دفع آمن</span>
          <span className="text-[9.5px] text-slate-500 font-medium leading-none">مشفر بالكامل 100%</span>
        </div>
      </div>

      {/* ── Fullscreen Zoom Lightbox Modal ── */}
      <AnimatePresence>
        {isZoomOpen && currentImg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsZoomOpen(false)}
            className="fixed inset-0 z-[99999] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <div className="relative max-w-4xl w-full max-h-[90vh] flex flex-col items-center">
              <button
                onClick={() => setIsZoomOpen(false)}
                className="absolute top-0 right-0 sm:-top-10 sm:-right-10 z-10 w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 text-white flex items-center justify-center transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="relative w-full h-[75vh]">
                <Image
                  src={currentImg}
                  alt={product.name}
                  fill
                  className="object-contain"
                  sizes="90vw"
                  priority
                />
              </div>

              {images.length > 1 && (
                <div className="flex items-center gap-2 mt-4 overflow-x-auto p-2 rounded-2xl bg-white/10 backdrop-blur-md">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelected(idx);
                      }}
                      className={`relative w-14 h-14 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                        selected === idx ? "border-[#02D3FF] scale-105" : "border-transparent opacity-60 hover:opacity-100"
                      }`}
                    >
                      <Image src={img} alt="" fill className="object-cover" sizes="60px" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
