"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { 
  FileText, 
  MessageSquare, 
  CheckCircle2, 
  ExternalLink,
  Layers
} from "lucide-react";
import type { Product } from "../../../components/products/types";
import { extractProductDetails, getOperatorInfo } from "./productUtils";

interface ProductDetailsProps {
  product: Product;
  company?: {
    nameAr?: string;
    bcNumber?: string;
    bcLink?: string;
    crNumber?: string;
  };
}

export default function ProductDetails({ product, company }: ProductDetailsProps) {
  const [activeTab, setActiveTab] = useState<"specs" | "reviews">("specs");

  const operator = getOperatorInfo(product.brand, product.name);
  const specs = extractProductDetails(product);

  const tabs = [
    { id: "specs" as const, label: "المواصفات", icon: FileText },
    { id: "reviews" as const, label: "التعليقات", icon: MessageSquare },
  ];

  // Default customer reviews / comments
  const defaultReviews = [
    {
      name: "عبدالله الشمري",
      city: "الرياض",
      date: "منذ يومين",
      comment: "سرعة ممتازة وثابتة جداً مع 5G وبدون أي تقطيع. التوصيل كان سريع والتعامل راقي جداً.",
    },
    {
      name: "سلطان القحطاني",
      city: "جدة",
      date: "منذ 4 أيام",
      comment: "شريحة ممتازة وسرعة عالية، وخدمة العملاء متعاونين جداً وسريعين في الرد على الواتساب.",
    },
    {
      name: "فهد الحربي",
      city: "الدمام",
      date: "منذ أسبوع",
      comment: "أفضل سعر حصلته للباقة، والتوصيل كان في وقت قياسي ومغلفة بشكل ممتاز.",
    },
    {
      name: "محمد العتيبي",
      city: "مكة المكرمة",
      date: "منذ أسبوعين",
      comment: "شغالة معي على راوتر منزلي وتعطي سرعات ممتازة لكامل البيت بدون أي مشاكل.",
    },
  ];

  const commentsList = (product.reviews && product.reviews.length > 0)
    ? product.reviews
    : defaultReviews;

  const verifyUrl = company?.bcLink || "https://eauthenticate.qrsipodllbjslinesiv.com/certificate-details/0000009809/1.INQ.1795133653.iSK5R4Xk4w8B.kKV7xcL9p-5Aj9LjuV6Ahzq7qSEwCGSpBZ998kiU";

  return (
    <div className="mt-8 sm:mt-12 border-t border-slate-200/90 pt-6 sm:pt-8" dir="rtl">
      
      {/* ── Segmented Nav Tabs (فقط المواصفات والتعليقات) ── */}
      <div className="flex items-center gap-2 pb-1 border-b border-slate-200/80 mb-6">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex items-center gap-1.5 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                isActive
                  ? "bg-[#01226B] text-white shadow-xs"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-[#01226B]"
              }`}
            >
              <Icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isActive ? "text-[#02D3FF]" : "text-slate-400"}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ── Tab Content Areas ── */}
      <div className="min-h-[180px]">
        <AnimatePresence mode="wait">
          
          {/* TAB 1: Specs */}
          {activeTab === "specs" && (
            <motion.div
              key="specs"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15 }}
              className="space-y-4 sm:space-y-5"
            >
              {/* Product Detailed Description */}
              {product.description && (
                <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-1.5">
                  <h3 className="text-xs sm:text-sm font-bold text-[#01226B] flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-[#02B9FA]" />
                    <span>تفاصيل الباقة</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                    {product.description}
                  </p>
                </div>
              )}

              {/* Specifications Table */}
              <div className="rounded-2xl border border-slate-200/90 overflow-hidden bg-white shadow-2xs">
                <div className="bg-slate-50 px-4 py-2.5 sm:py-3 border-b border-slate-200/80 flex items-center justify-between">
                  <h3 className="text-xs sm:text-sm font-bold text-[#01226B] flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[#005AAD]" />
                    <span>جدول مواصفات الباقة</span>
                  </h3>
                  <span className="text-[10px] sm:text-xs font-semibold text-slate-500">
                    المشغل: {operator.nameAr}
                  </span>
                </div>

                <div className="divide-y divide-slate-100 text-xs sm:text-sm">
                  {/* المشغل */}
                  <div className="grid grid-cols-3 sm:grid-cols-4 px-4 py-2.5 hover:bg-slate-50/60 transition-colors">
                    <span className="font-semibold text-slate-500">شركة الاتصالات</span>
                    <span className="col-span-2 sm:col-span-3 font-bold text-[#01226B]">{operator.nameAr}</span>
                  </div>

                  {/* حجم البيانات */}
                  <div className="grid grid-cols-3 sm:grid-cols-4 px-4 py-2.5 hover:bg-slate-50/60 transition-colors">
                    <span className="font-semibold text-slate-500">حجم البيانات</span>
                    <span className="col-span-2 sm:col-span-3 font-bold text-[#01226B]">{specs.data}</span>
                  </div>

                  {/* الصلاحية */}
                  <div className="grid grid-cols-3 sm:grid-cols-4 px-4 py-2.5 hover:bg-slate-50/60 transition-colors">
                    <span className="font-semibold text-slate-500">الصلاحية</span>
                    <span className="col-span-2 sm:col-span-3 font-bold text-[#01226B]">{specs.validity}</span>
                  </div>

                  {/* شبكة الاتصال */}
                  <div className="grid grid-cols-3 sm:grid-cols-4 px-4 py-2.5 hover:bg-slate-50/60 transition-colors">
                    <span className="font-semibold text-slate-500">الشبكة</span>
                    <span className="col-span-2 sm:col-span-3 font-bold text-[#01226B]">{specs.network}</span>
                  </div>

                  {/* الاستخدام العادل */}
                  <div className="grid grid-cols-3 sm:grid-cols-4 px-4 py-2.5 hover:bg-slate-50/60 transition-colors">
                    <span className="font-semibold text-slate-500">الاستخدام</span>
                    <span className="col-span-2 sm:col-span-3 font-bold text-emerald-700">{specs.fairUsage}</span>
                  </div>

                  {/* نوع الشريحة */}
                  <div className="grid grid-cols-3 sm:grid-cols-4 px-4 py-2.5 hover:bg-slate-50/60 transition-colors">
                    <span className="font-semibold text-slate-500">نوع الشريحة</span>
                    <span className="col-span-2 sm:col-span-3 font-bold text-[#01226B]">{specs.simType}</span>
                  </div>

                  {/* Custom Specifications */}
                  {product.specifications && product.specifications.length > 0 && (
                    product.specifications.map((group, gi) => (
                      <div key={gi} className="contents">
                        {group.items.map((item, ii) => (
                          <div key={ii} className="grid grid-cols-3 sm:grid-cols-4 px-4 py-2.5 hover:bg-slate-50/60 transition-colors">
                            <span className="font-semibold text-slate-500">{item.label}</span>
                            <span className="col-span-2 sm:col-span-3 font-bold text-[#01226B]">{item.value}</span>
                          </div>
                        ))}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: Comments / Reviews (التعليقات فقط بدون أي نجوم أو تقييم) */}
          {activeTab === "reviews" && (
            <motion.div
              key="reviews"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15 }}
              className="space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {commentsList.map((rev, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 sm:p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-slate-100 text-[#01226B] font-bold text-xs flex items-center justify-center shrink-0">
                          {rev.name.charAt(0)}
                        </div>
                        <div>
                          <div className="text-xs sm:text-[13px] font-bold text-slate-900">{rev.name}</div>
                          <div className="text-[10px] text-slate-400">
                            {rev.date || "عميل موثق"}
                          </div>
                        </div>
                      </div>

                      <div className="inline-flex items-center gap-1 text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>طلب مؤكد</span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* ── Official Trust Card ── */}
      <div className="mt-8 p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-3">
          <div className="relative w-24 sm:w-28 h-7 sm:h-8">
            <Image
              src="/trusted-center-logo.webp"
              alt="المركز السعودي للأعمال"
              fill
              className="object-contain"
            />
          </div>
          <div className="h-5 w-px bg-slate-200" />
          <div className="relative w-16 sm:w-20 h-6 sm:h-7">
            <Image
              src="/commerce.webp"
              alt="وزارة التجارة"
              fill
              className="object-contain"
            />
          </div>
        </div>

        <div className="text-center sm:text-right space-y-0.5">
          <div className="text-xs font-bold text-[#01226B]">
            متجر موثق ومعتمد رسمياً بالمملكة العربية السعودية
          </div>
          <div className="text-[10px] sm:text-[11px] text-slate-500">
            رقم التوثيق: <span dir="ltr" className="font-mono font-bold text-slate-700">{company?.bcNumber || "0000009809"}</span>
          </div>
        </div>

        <a
          href={verifyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 sm:py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[11px] sm:text-xs font-bold transition-all shrink-0 cursor-pointer"
        >
          <span>التحقق</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

    </div>
  );
}
