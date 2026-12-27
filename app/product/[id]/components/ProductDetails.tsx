"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { 
  FileText, 
  MessageSquare, 
  CircleHelp,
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
  const [activeTab, setActiveTab] = useState<"specs" | "reviews" | "questions">("specs");

  const operator = getOperatorInfo(product.brand, product.name);
  const specs = extractProductDetails(product);

  const tabs = [
    { id: "specs" as const, label: "وصف المنتج", icon: FileText },
    { id: "reviews" as const, label: "التقييمات", icon: MessageSquare },
    { id: "questions" as const, label: "الأسئلة", icon: CircleHelp },
  ];

  const commentsList = product.reviews ?? [];
  const verifyUrl = company?.bcLink?.startsWith("https://eauthenticate.saudibusiness.gov.sa/certificate-details/")
    ? company.bcLink : null;

  return (
    <div id="product-details" className="scroll-mt-28 mt-6 rounded-2xl border border-[#dbeaed] bg-white p-3 sm:p-7" dir="rtl">
      
      {/* ── Segmented Nav Tabs (فقط المواصفات والتعليقات) ── */}
      <div className="grid grid-cols-3 border-b border-slate-200/80 mb-6">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              aria-pressed={isActive} onClick={() => setActiveTab(tab.id)}
              className={`relative flex items-center justify-center gap-1 px-1 py-4 border-b-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                isActive
                  ? "border-[#10ACD2] text-[#076e85] bg-[#edf9fb]"
                  : "border-transparent text-slate-600 hover:bg-slate-100 hover:text-[#1B2026]"
              }`}
            >
              <Icon className={`hidden sm:block w-4 h-4 ${isActive ? "text-[#076e85]" : "text-slate-400"}`} />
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
                  <h3 className="text-xs sm:text-sm font-bold text-[#1B2026] flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-[#10ACD2]" />
                    <span>تفاصيل الباقة</span>
                  </h3>
                  <p className="text-sm sm:text-base text-slate-700 leading-8 whitespace-pre-line">
                    {product.description}
                  </p>
                </div>
              )}

              {/* Specifications Table */}
              <div className="rounded-2xl border border-slate-200/90 overflow-hidden bg-white shadow-2xs">
                <div className="bg-slate-50 px-4 py-2.5 sm:py-3 border-b border-slate-200/80 flex items-center justify-between">
                  <h3 className="text-xs sm:text-sm font-bold text-[#1B2026] flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[#086880]" />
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
                    <span className="col-span-2 sm:col-span-3 font-bold text-[#1B2026]">{operator.nameAr}</span>
                  </div>

                  {/* حجم البيانات */}
                  <div className="grid grid-cols-3 sm:grid-cols-4 px-4 py-2.5 hover:bg-slate-50/60 transition-colors">
                    <span className="font-semibold text-slate-500">حجم البيانات</span>
                    <span className="col-span-2 sm:col-span-3 font-bold text-[#1B2026]">{specs.data}</span>
                  </div>

                  {/* الصلاحية */}
                  <div className="grid grid-cols-3 sm:grid-cols-4 px-4 py-2.5 hover:bg-slate-50/60 transition-colors">
                    <span className="font-semibold text-slate-500">الصلاحية</span>
                    <span className="col-span-2 sm:col-span-3 font-bold text-[#1B2026]">{specs.validity}</span>
                  </div>

                  {/* شبكة الاتصال */}
                  <div className="grid grid-cols-3 sm:grid-cols-4 px-4 py-2.5 hover:bg-slate-50/60 transition-colors">
                    <span className="font-semibold text-slate-500">الشبكة</span>
                    <span className="col-span-2 sm:col-span-3 font-bold text-[#1B2026]">{specs.network}</span>
                  </div>

                  {/* الاستخدام العادل */}
                  <div className="grid grid-cols-3 sm:grid-cols-4 px-4 py-2.5 hover:bg-slate-50/60 transition-colors">
                    <span className="font-semibold text-slate-500">الاستخدام</span>
                    <span className="col-span-2 sm:col-span-3 font-bold text-emerald-700">{specs.fairUsage}</span>
                  </div>

                  {/* نوع الشريحة */}
                  <div className="grid grid-cols-3 sm:grid-cols-4 px-4 py-2.5 hover:bg-slate-50/60 transition-colors">
                    <span className="font-semibold text-slate-500">نوع الشريحة</span>
                    <span className="col-span-2 sm:col-span-3 font-bold text-[#1B2026]">{specs.simType}</span>
                  </div>

                  {/* Custom Specifications */}
                  {product.specifications && product.specifications.length > 0 && (
                    product.specifications.map((group, gi) => (
                      <div key={gi} className="contents">
                        {group.items.map((item, ii) => (
                          <div key={ii} className="grid grid-cols-3 sm:grid-cols-4 px-4 py-2.5 hover:bg-slate-50/60 transition-colors">
                            <span className="font-semibold text-slate-500">{item.label}</span>
                            <span className="col-span-2 sm:col-span-3 font-bold text-[#1B2026]">{item.value}</span>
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
                {!commentsList.length && <p className="text-sm text-slate-600">لا توجد تقييمات لهذا المنتج حتى الآن.</p>}
                {commentsList.map((rev, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 sm:p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-slate-100 text-[#1B2026] font-bold text-xs flex items-center justify-center shrink-0">
                          {rev.name.charAt(0)}
                        </div>
                        <div>
                          <div className="text-xs sm:text-[13px] font-bold text-slate-900">{rev.name}</div>
                          <div className="text-[10px] text-slate-400">
                            {rev.date}
                          </div>
                        </div>
                      </div>

                      {rev.rate > 0 && <span className="text-sm font-bold text-[#076e85]">{rev.rate} / 5 ★</span>}
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === "questions" && (
            <div key="questions" className="divide-y divide-slate-100">
              {[["ما نوع الشريحة؟", specs.simType], ["ما الشبكة المدعومة؟", specs.network], ["كم مدة الباقة؟", specs.validity], ["كم حجم البيانات؟", specs.data]].map(([question, answer]) => answer && (
                <details key={question} className="py-4 text-sm">
                  <summary className="cursor-pointer font-bold">{question}</summary>
                  <p className="mt-3 text-[#076e85]">{answer}</p>
                </details>
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Official Trust Card ── */}
      {verifyUrl && <div className="mt-8 p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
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
          <div className="text-xs font-bold text-[#1B2026]">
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
      </div>}

    </div>
  );
}
