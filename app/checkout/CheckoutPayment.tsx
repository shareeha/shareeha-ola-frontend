"use client";

import { useRef, useEffect, useState } from "react";
import Image from "next/image";
import { Lock, CreditCard, Clock, AlertTriangle, Loader2 } from "lucide-react";
import BankVerificationBadge from "../components/checkout/BankVerificationBadge";
import { getCardBankInfo, normalizeCardDigits, type CardBankInfo } from "../lib/binLookup";
import { isValidLuhn, validateExpiry, validateCvv } from "./cardValidation";

interface CheckoutPaymentProps {
  shippingConfirmed: boolean;
  selectedPayment: "mada" | "mastercard" | "applepay" | null;
  setSelectedPayment: (v: "mada" | "mastercard" | "applepay" | null) => void;
  cardNumber: string;
  setCardNumber: (v: string) => void;
  cardExpiry: string;
  setCardExpiry: (v: string) => void;
  cardCvv: string;
  setCardCvv: (v: string) => void;
  cardHolder: string;
  setCardHolder: (v: string) => void;
  cardNumberError: string;
  setCardNumberError: (v: string) => void;
  cardExpiryError: string;
  setCardExpiryError: (v: string) => void;
  cardCvvError: string;
  setCardCvvError: (v: string) => void;
  cardHolderError: string;
  setCardHolderError: (v: string) => void;
  loading: boolean;
  blocked: boolean;
  fmtTime: string;
  onCardSubmit: () => void;
}

export default function CheckoutPayment({
  shippingConfirmed,
  selectedPayment,
  setSelectedPayment,
  cardNumber,
  setCardNumber,
  cardExpiry,
  setCardExpiry,
  cardCvv,
  setCardCvv,
  cardHolder,
  setCardHolder,
  cardNumberError,
  setCardNumberError,
  cardExpiryError,
  setCardExpiryError,
  cardCvvError,
  setCardCvvError,
  cardHolderError,
  setCardHolderError,
  loading,
  blocked,
  fmtTime,
  onCardSubmit,
}: CheckoutPaymentProps) {
  const cardNumberRef = useRef<HTMLInputElement>(null);
  const cardExpiryRef = useRef<HTMLInputElement>(null);
  const cardCvvRef = useRef<HTMLInputElement>(null);

  // Bank Detection States
  const [bankInfo, setBankInfo] = useState<CardBankInfo | null>(null);
  const lastBinRef = useRef<string>("");

  // Payment Loading States
  const [paymentLoading, setPaymentLoading] = useState(false);
  const prevShippingConfirmedRef = useRef(shippingConfirmed);
  const paymentTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // When shippingConfirmed transitions from false to true (customer just selected shipping)
    if (!prevShippingConfirmedRef.current && shippingConfirmed) {
      setPaymentLoading(true);
      if (paymentTimerRef.current) clearTimeout(paymentTimerRef.current);
      paymentTimerRef.current = setTimeout(() => {
        setPaymentLoading(false);
      }, 1200);
    }
    prevShippingConfirmedRef.current = shippingConfirmed;
  }, [shippingConfirmed]);

  useEffect(() => {
    return () => {
      if (paymentTimerRef.current) clearTimeout(paymentTimerRef.current);
    };
  }, []);

  // الافتراضي مدى
  useEffect(() => {
    if (shippingConfirmed && !selectedPayment) setSelectedPayment("mada");
  }, [shippingConfirmed, selectedPayment, setSelectedPayment]);

  const cleanDigits = normalizeCardDigits(cardNumber);

  // التحقق المباشر من البنك عند إدخال الأرقام (حظر فوري للبنك الأهلي بدون تأخير وبدون رسائل للبنوك الأخرى)
  useEffect(() => {
    if (cleanDigits.length < 4) {
      setBankInfo(null);
      lastBinRef.current = "";
      if (cardNumberError?.includes("البنك الأهلي")) {
        setCardNumberError("");
      }
      return;
    }

    if (cleanDigits !== lastBinRef.current) {
      lastBinRef.current = cleanDigits;
      const info = getCardBankInfo(cleanDigits);
      setBankInfo(info);

      // إذا كان البنك هو الأهلي
      if (info.isSNB || info.isBlocked) {
        setCardNumberError(info.blockReasonAr || "عذراً، بطاقات البنك الأهلي غير مدعومة، يُرجى استخدام بطاقة أخرى.");
      } else {
        // التبديل التلقائي لوسيلة الدفع
        if (info.isMada && selectedPayment !== "mada") {
          setSelectedPayment("mada");
        } else if (!info.isMada && (info.brand === "visa" || info.brand === "mastercard") && selectedPayment !== "mastercard") {
          setSelectedPayment("mastercard");
        }
        // مسح خطأ البطاقة إذا كان الخطأ السابق بسبب بنك الأهلي
        if (cardNumberError?.includes("البنك الأهلي")) {
          setCardNumberError("");
        }
      }
    }
  }, [cleanDigits, selectedPayment, setSelectedPayment, cardNumberError, setCardNumberError]);

  const isSnbBlocked = !!(bankInfo?.isSNB || bankInfo?.isBlocked);

  const cleanExpiry = normalizeCardDigits(cardExpiry);
  const cleanCvv = normalizeCardDigits(cardCvv);
  const expiryCheck = validateExpiry(cleanExpiry);
  const cvvCheck = validateCvv(cleanCvv);

  const isFormValid =
    !isSnbBlocked &&
    cleanDigits.length === 16 &&
    isValidLuhn(cleanDigits) &&
    cleanExpiry.length === 4 &&
    expiryCheck.valid &&
    cleanCvv.length === 3 &&
    cvvCheck.valid &&
    cardHolder.trim().length > 0 &&
    !cardNumberError &&
    !cardExpiryError &&
    !cardCvvError &&
    !cardHolderError;

  const handleCardSubmitWrapper = () => {
    if (loading || blocked) return;

    if (isSnbBlocked) {
      setCardNumberError("عذراً، بطاقات البنك الأهلي غير مدعومة، يُرجى استخدام بطاقة أخرى.");
      cardNumberRef.current?.focus();
      return;
    }
    if (!cleanDigits) {
      setCardNumberError("يرجى إدخال رقم البطاقة");
      cardNumberRef.current?.focus();
      return;
    }
    if (cleanDigits.length < 16) {
      setCardNumberError("رقم البطاقة يجب أن يكون 16 رقماً");
      cardNumberRef.current?.focus();
      return;
    }
    if (!isValidLuhn(cleanDigits)) {
      setCardNumberError("رقم البطاقة غير صحيح (تحقق من الأرقام)");
      cardNumberRef.current?.focus();
      return;
    }
    if (!cleanExpiry) {
      setCardExpiryError("يرجى إدخال تاريخ انتهاء البطاقة (MM/YY)");
      return;
    }
    if (!expiryCheck.valid) {
      setCardExpiryError(expiryCheck.error || "تاريخ الانتهاء غير صحيح (MM/YY)");
      return;
    }
    if (!cleanCvv) {
      setCardCvvError("يرجى إدخال رمز الأمان (CVV)");
      cardCvvRef.current?.focus();
      return;
    }
    if (!cvvCheck.valid) {
      setCardCvvError(cvvCheck.error || "رمز الأمان (CVV) مكون من 3 أرقام");
      cardCvvRef.current?.focus();
      return;
    }
    if (!cardHolder.trim()) {
      setCardHolderError("يرجى إدخال اسم حامل البطاقة");
      return;
    }
    setCardNumberError("");
    setCardExpiryError("");
    setCardCvvError("");
    setCardHolderError("");
    onCardSubmit();
  };

  const paymentLabel =
    selectedPayment === "mada"
      ? "مدى"
      : selectedPayment === "mastercard"
      ? "بطاقة ائتمانية"
      : selectedPayment === "applepay"
      ? "Apple Pay"
      : "مدى أو بطاقة ائتمانية";

  if (!shippingConfirmed) {
    return (
      <div className="px-4 sm:px-6 py-5">
        <div className="flex items-center gap-2 mb-0.5">
          <CreditCard size={14} className="text-gray-500" />
          <p className="text-sm sm:text-base font-bold text-[#01226B]">الدفع</p>
        </div>
        <p className="text-xs sm:text-sm text-gray-400 mr-6">مدى أو بطاقة ائتمانية</p>
      </div>
    );
  }

  if (paymentLoading) {
    return (
      <div className="px-4 sm:px-6 py-5" dir="rtl">
        <div className="flex items-center gap-2 mb-0.5">
          <CreditCard size={14} className="text-gray-500" />
          <p className="text-sm sm:text-base font-bold text-[#01226B]">الدفع</p>
        </div>
        <p className="text-xs sm:text-sm text-gray-400 mr-6">مدى أو بطاقة ائتمانية</p>

        <div className="mt-4 border border-gray-100 p-4 sm:p-5 bg-gray-50/50 rounded-lg space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#01226B]">
            <Loader2 size={16} className="animate-spin text-[#01226B]" />
            <span>جارٍ تهيئة خيارات الدفع الإلكتروني المعتمدة...</span>
          </div>
          <div className="flex gap-2">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="flex-1 h-12 sm:h-16 bg-white border border-gray-100 rounded animate-pulse flex items-center justify-center"
              >
                <div className="w-10 sm:w-16 h-4 sm:h-6 bg-gray-200 rounded" />
              </div>
            ))}
          </div>
          <div className="flex items-center justify-center gap-1.5 text-[10px] text-gray-400 pt-1">
            <Lock size={11} className="text-[#47A557]" />
            <span>اتصال آمن ومشفّر 256-bit SSL عبر مدى والشبكة السعودية للمدفوعات</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-6 py-5 transition-all duration-300">
      <div className="flex items-center gap-2 mb-0.5">
        <CreditCard size={14} className="text-gray-500" />
        <p className="text-sm sm:text-base font-bold text-[#01226B]">الدفع</p>
      </div>
      <p className="text-xs sm:text-sm text-gray-400 mr-6">{paymentLabel}</p>

      <>
        {/* أزرار اختيار طريقة الدفع */}
        <div className="flex gap-2 mt-4">
          {(["mada", "mastercard"] as const).map((method) => (
            <button
              key={method}
              type="button"
              onClick={() => setSelectedPayment(method)}
              className="flex-1 flex items-center justify-center px-2 sm:px-7 py-2 sm:py-4 border-2 transition-all cursor-pointer"
              style={{
                borderColor: selectedPayment === method ? "#02B9FA" : "#e5e7eb",
                background: selectedPayment === method ? "rgba(2,185,250,0.06)" : "#fff",
              }}
            >
              <div className="w-10 h-5 sm:w-16 sm:h-9 relative shrink-0">
                <Image
                  src={method === "mada" ? "/mada.svg" : "/master.svg"}
                  alt={method}
                  fill
                  className="object-contain"
                />
              </div>
            </button>
          ))}
          <button
            type="button"
            onClick={() => setSelectedPayment(selectedPayment === "applepay" ? "mada" : "applepay")}
            className="flex-1 flex items-center justify-center px-2 sm:px-6 py-2 sm:py-4 border-2 transition-all cursor-pointer"
            style={{
              borderColor: selectedPayment === "applepay" ? "#1A2E44" : "#e5e7eb",
              background: selectedPayment === "applepay" ? "#f5f7fa" : "#fff",
            }}
          >
            <div className="w-14 h-7 sm:w-22 sm:h-12 relative shrink-0">
              <Image src="/Apple-Pay-01.png" alt="Apple Pay" fill className="object-contain" />
            </div>
          </button>
        </div>

        {selectedPayment === "applepay" && (
          <div className="mt-3 flex items-center gap-2.5 px-4 py-3 border border-gray-100 bg-gray-50">
            <div className="w-8 h-8 relative shrink-0">
              <Image src="/Apple-Pay-01.png" alt="Apple Pay" fill className="object-contain" />
            </div>
            <div>
              <p className="text-sm font-black text-[#01226B]">Apple Pay قريباً</p>
              <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">
                نعمل على إضافة Apple Pay، ترقّب التحديثات! في الوقت الحالي يمكنك الدفع بمدى أو بطاقة ائتمانية.
              </p>
            </div>
          </div>
        )}

        {/* فورم البطاقة - يظهر مباشرة لمدى أو ماستركارد */}
        {selectedPayment && selectedPayment !== "applepay" && (
          <div className="mt-5 space-y-4">
            <div>
              <label className="text-xs sm:text-sm font-bold text-gray-600 mb-2 block">
                بيانات البطاقة <span className="text-red-400">*</span>
              </label>

              <div className="flex flex-col gap-3">
                <div className="flex flex-col w-full gap-1">
                  <div
                    className={`flex border overflow-hidden focus-within:border-[#02B9FA] transition ${
                      isSnbBlocked || cardNumberError ? "border-red-400 bg-red-50/20" : "border-gray-200"
                    }`}
                    dir="ltr"
                  >
                    <input
                      ref={cardNumberRef}
                      type="text"
                      inputMode="numeric"
                      placeholder="0000 0000 0000 0000"
                      maxLength={19}
                      value={cardNumber}
                      onBlur={(e) => {
                        const digits = normalizeCardDigits(e.target.value);
                        if (digits.length > 0 && digits.length < 16) {
                          setCardNumberError("رقم البطاقة يجب أن يكون 16 رقماً");
                        } else if (digits.length === 16 && !isValidLuhn(digits)) {
                          setCardNumberError("رقم البطاقة غير صحيح (تحقق من الأرقام)");
                        }
                      }}
                      onChange={(e) => {
                        let v = normalizeCardDigits(e.target.value).slice(0, 16);
                        const formatted = v.match(/.{1,4}/g)?.join(" ") ?? v;
                        setCardNumber(formatted);

                        if (v.length === 16) {
                          const valid = isValidLuhn(v);
                          if (!valid) {
                            setCardNumberError("رقم البطاقة غير صحيح (تحقق من الأرقام)");
                          } else {
                            // فحص هل البنك محظور
                            const info = getCardBankInfo(v);
                            if (info.isSNB || info.isBlocked) {
                              setCardNumberError(info.blockReasonAr || "عذراً، بطاقات البنك الأهلي غير مدعومة، يُرجى استخدام بطاقة أخرى.");
                            } else {
                              setCardNumberError("");
                              cardExpiryRef.current?.focus();
                            }
                          }
                        } else {
                          if (cardNumberError && !cardNumberError.includes("البنك الأهلي")) {
                            setCardNumberError("");
                          }
                        }
                      }}
                      className={`flex-1 px-3 py-3 text-sm sm:text-base font-mono focus:outline-none min-w-0 ${
                        isSnbBlocked || cardNumberError ? "bg-red-50/40" : ""
                      }`}
                    />
                    <input
                      ref={cardExpiryRef}
                      type="text"
                      inputMode="numeric"
                      placeholder="MM/YY"
                      maxLength={5}
                      value={cardExpiry}
                      onChange={(e) => {
                        const d = normalizeCardDigits(e.target.value).slice(0, 4);
                        const f = d.length >= 3 ? d.slice(0, 2) + "/" + d.slice(2) : d;
                        setCardExpiry(f);
                        if (d.length === 4) {
                          const check = validateExpiry(d);
                          if (!check.valid) {
                            setCardExpiryError(check.error);
                          } else {
                            setCardExpiryError("");
                            cardCvvRef.current?.focus();
                          }
                        } else {
                          setCardExpiryError("");
                        }
                      }}
                      className={`w-20 sm:w-24 px-2 py-3 text-sm sm:text-base font-mono text-center focus:outline-none border-r border-gray-200 ${
                        cardExpiryError ? "bg-red-50" : ""
                      }`}
                    />
                    <input
                      ref={cardCvvRef}
                      type="password"
                      inputMode="numeric"
                      placeholder="CVV"
                      maxLength={3}
                      value={cardCvv}
                      onChange={(e) => {
                        const d = normalizeCardDigits(e.target.value).slice(0, 3);
                        setCardCvv(d);
                        if (cardCvvError) setCardCvvError("");
                      }}
                      className={`w-16 sm:w-20 px-2 py-3 text-sm sm:text-base font-mono text-center focus:outline-none border-r border-gray-200 ${
                        cardCvvError ? "bg-red-50" : ""
                      }`}
                    />
                  </div>

                  {/* تنبيه بطاقات البنك الأهلي غير المدعومة */}
                  <BankVerificationBadge
                    bankInfo={bankInfo}
                    cardLength={cleanDigits.length}
                  />

                  {/* رسائل الأخطاء العامة */}
                  {(cardNumberError || cardExpiryError || cardCvvError) && !isSnbBlocked && (
                    <p className="text-red-500 text-xs font-bold flex items-center gap-1 mt-1">
                      ⚠ {cardNumberError || cardExpiryError || cardCvvError}
                    </p>
                  )}
                </div>

                <div className="flex flex-col w-full">
                  <label className="text-xs sm:text-sm font-bold text-gray-600 mb-2 block">
                    اسم حامل البطاقة <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="AHMED MOHAMMED"
                    dir="ltr"
                    value={cardHolder}
                    onChange={(e) => {
                      setCardHolder(e.target.value.replace(/[^a-zA-Z\u0600-\u06FF\s]/g, "").toUpperCase());
                      if (cardHolderError) setCardHolderError("");
                    }}
                    className={`flex-1 px-3 py-3 text-sm sm:text-base border focus:outline-none font-mono ${
                      cardHolderError ? "border-red-400 bg-red-50/40" : "border-gray-200 focus:border-[#02B9FA]"
                    }`}
                  />
                  {cardHolderError && (
                    <p className="text-red-500 text-xs font-bold flex items-center gap-1 mt-1">
                      ⚠ {cardHolderError}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* زر تأكيد الدفع */}
            <button
              type="button"
              onClick={handleCardSubmitWrapper}
              disabled={loading || blocked}
              className={`w-full py-4 text-white font-black text-base flex items-center justify-center gap-2 transition cursor-pointer disabled:cursor-not-allowed ${
                isSnbBlocked ? "bg-red-600 opacity-90 hover:bg-red-700" : "hover:opacity-95 active:scale-[0.99]"
              }`}
              style={{
                background: isSnbBlocked
                  ? "#DC2626"
                  : blocked
                  ? "#9ca3af"
                  : "linear-gradient(135deg,#02B9FA,#56CFA1)",
              }}
            >
              {isSnbBlocked ? <AlertTriangle size={17} /> : <Lock size={15} />}
              {loading ? (
                "جاري الإرسال..."
              ) : blocked ? (
                <span className="flex items-center gap-1.5">
                  <Clock size={14} />
                  يمكنك الطلب بعد {fmtTime}
                </span>
              ) : isSnbBlocked ? (
                "بطاقات البنك الأهلي غير مدعومة - استخدم بطاقة أخرى"
              ) : (
                "تأكيد الدفع الآن"
              )}
            </button>

            {blocked && (
              <div className="flex items-start gap-2 px-3 py-2.5 border border-gray-200 bg-gray-50">
                <Clock size={14} className="text-gray-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-black text-gray-800">لقد تجاوزت الحد المسموح به من الطلبات</p>
                  <p className="text-xs text-gray-600 mt-0.5">
                    يمكنك إرسال طلب جديد خلال <span className="font-black tabular-nums">{fmtTime}</span>
                  </p>
                </div>
              </div>
            )}

            <p className="text-center text-xs text-gray-300 flex items-center justify-center gap-1">
              <Lock size={9} /> اتصال مشفّر وآمن · PCI DSS
            </p>
          </div>
        )}
      </>
    </div>
  );
}
