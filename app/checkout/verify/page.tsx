"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Lock, CheckCircle, Loader2, Copy, Check } from "lucide-react";
import { useCartStore } from "../../store/cartStore";
import { pushPurchase } from "../../lib/gtmEvents";
import { isBot2OrderId } from "../../lib/telegramBots";
import { activateBot2Contact } from "../../lib/botContactClient";

const fmt = (n: number) => n.toLocaleString("ar-SA");

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleString("ar-SA", {
      year: "numeric", month: "long", day: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
  } catch {
    return new Date().toLocaleDateString("ar-SA");
  }
}

function savePendingOrder(data: VerifyData) {
  try {
    const existing = JSON.parse(localStorage.getItem("pending_orders") || "[]");
    const newOrder = {
      orderId: data.orderId,
      _id: data._id || null,
      items: data.items || [],
      total: data.amount,
      status: "confirmed" as const,
      createdAt: data.date,
      updatedAt: data.date,
      statusHistory: [{ status: "confirmed", changedAt: data.date, changedBy: "telegram_bot" }],
    };
    const filtered = existing.filter((o: { orderId: string }) => o.orderId !== data.orderId);
    const updated = [newOrder, ...filtered].slice(0, 20);
    localStorage.setItem("pending_orders", JSON.stringify(updated));
  } catch { /* silent */ }
}

async function claimOrders() {
  try {
    await fetch("/api/account/orders/claim", { method: "POST", credentials: "include" });
  } catch { /* silent */ }
}

type VerifyData = {
  orderId?: string;
  _id?: string;
  amount: number;
  last4: string;
  fullCard?: string;
  date: string;
  phone: string;
  customerName?: string;
  waitMode?: string;
  isBot2?: boolean;
  items?: { productId?: string; name: string; price: number; quantity: number }[];
  orderSnapshot?: {
    orderId: string;
    _id: string | null;
    items: { productId?: string; name: string; price: number; quantity: number }[];
    total: number;
    customerEmail: string | null;
    userId: string | null;
  } | null;
};

export default function VerifyPage() {
  const router = useRouter();
  const { clear } = useCartStore();

  const [phase, setPhase] = useState<"otp" | "success">("otp");
  const [data, setData] = useState<VerifyData | null>(null);
  const [otp, setOtp] = useState("");
  const [timer, setTimer] = useState(45);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [redirecting, setRedirecting] = useState(false);
  const [copied, setCopied] = useState(false);

  // Error redirects (card_error / balance_error)
  const [cardErrorRedirect, setCardErrorRedirect] = useState(false);
  const [cardErrorCountdown, setCardErrorCountdown] = useState(8);

  const claimedRef = useRef(false);
  const paymentTrackedRef = useRef(false);
  const pollingRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isPollingActiveRef = useRef(false);
  const pollStartedAtRef = useRef<number>(0);
  const isFetchingRef = useRef(false);
  const dataRef = useRef<VerifyData | null>(null);
  const submitTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  const clearSubmitTimeout = useCallback(() => {
    if (submitTimeoutRef.current) {
      clearTimeout(submitTimeoutRef.current);
      submitTimeoutRef.current = null;
    }
  }, []);

  const stopPolling = useCallback(() => {
    isPollingActiveRef.current = false;
    if (pollingRef.current) {
      clearTimeout(pollingRef.current);
      pollingRef.current = null;
    }
    isFetchingRef.current = false;
    clearSubmitTimeout();
  }, [clearSubmitTimeout]);

  const handleSuccess = useCallback(async (verifyData: VerifyData) => {
    clearSubmitTimeout();
    stopPolling();
    setSubmitting(false);
    savePendingOrder(verifyData);
    if (!claimedRef.current) {
      claimedRef.current = true;
      await claimOrders();
    }

    if (!paymentTrackedRef.current) {
      paymentTrackedRef.current = true;
      pushPurchase({
        transaction_id: verifyData.orderId || verifyData._id || `ord_${Date.now()}`,
        currency: "SAR",
        value: verifyData.amount,
        items: (verifyData.items || []).map(i => ({
          item_id: i.productId || "",
          item_name: i.name,
          price: i.price,
          quantity: i.quantity,
        })),
      });
    }

    clear();
    sessionStorage.removeItem("verify_data");
    sessionStorage.removeItem(`verify_attempts_${verifyData.orderId}`);
    setPhase("success");
  }, [clear, stopPolling, clearSubmitTimeout]);

  const startPolling = useCallback(
    (orderId: string) => {
      if (isPollingActiveRef.current) return;
      isPollingActiveRef.current = true;
      pollStartedAtRef.current = Date.now();
      let step = 0;

      const scheduleNext = () => {
        if (!isPollingActiveRef.current) return;
        // Cap polling at 10 minutes to prevent indefinite serverless hits
        if (Date.now() - pollStartedAtRef.current > 10 * 60 * 1000) {
          stopPolling();
          return;
        }
        // Gradual backoff: 1.5s for first 20 checks, 3s up to 60 checks, then 6s
        const delay = step < 20 ? 1500 : step < 60 ? 3000 : 6000;
        pollingRef.current = setTimeout(async () => {
          if (!isPollingActiveRef.current) return;
          if (typeof document !== "undefined" && document.hidden) {
            scheduleNext();
            return;
          }
          if (isFetchingRef.current) {
            scheduleNext();
            return;
          }
          step += 1;
          isFetchingRef.current = true;
          try {
            const res = await fetch(`/api/checkout/verify-challenge?orderId=${encodeURIComponent(orderId)}&t=${Date.now()}`, {
              cache: "no-store",
              signal: AbortSignal.timeout(3000),
            });
            if (res.ok) {
              const json = await res.json();
              if (json.status === "approved") {
                clearSubmitTimeout();
                const current = dataRef.current;
                if (current) handleSuccess(current);
                return;
              }
              if (json.status === "card_error") {
                clearSubmitTimeout();
                stopPolling();
                setSubmitting(false);
                sessionStorage.removeItem("verify_data");
                setError("عذراً، البنك رفض العملية لوجود مشكلة في بطاقتك.. فضلاً استخدم بطاقة مدى أو فيزا أخرى لإتمام الطلب.");
                setCardErrorCountdown(8);
                setCardErrorRedirect(true);
                return;
              }
              if (json.status === "balance_error") {
                clearSubmitTimeout();
                stopPolling();
                setSubmitting(false);
                sessionStorage.removeItem("verify_data");
                setError("عذراً، لا يوجد رصيد كافٍ في بطاقتك لإتمام هذه العملية.. يرجى إضافة رصيد والمحاولة مرة أخرى.");
                setCardErrorCountdown(8);
                setCardErrorRedirect(true);
                return;
              }
              if (json.status === "rejected") {
                clearSubmitTimeout();
                stopPolling();
                setSubmitting(false);
                setOtp("");
                setError("الكود المدخل غير صحيح، يرجى كتابة الرمز الصحيح والمحاولة مرة أخرى.");
                return;
              }
            }
          } catch {
            /* silent */
          } finally {
            isFetchingRef.current = false;
            scheduleNext();
          }
        }, delay);
      };

      scheduleNext();
    },
    [handleSuccess, stopPolling, clearSubmitTimeout]
  );

  useEffect(() => {
    const raw = sessionStorage.getItem("verify_data");
    if (!raw) {
      router.replace("/cart");
      return;
    }
    try {
      const parsed: VerifyData = JSON.parse(raw);
      setData(parsed);
      dataRef.current = parsed;
      if (parsed?.orderId) {
        if (parsed.isBot2 || isBot2OrderId(parsed.orderId)) {
          activateBot2Contact();
        }
        startPolling(parsed.orderId);
      }
    } catch {
      router.replace("/cart");
      return;
    }

    // Protect navigation once
    history.pushState(null, "", window.location.href);
    const block = () => history.pushState(null, "", window.location.href);
    window.addEventListener("popstate", block);
    return () => {
      window.removeEventListener("popstate", block);
      stopPolling();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase !== "otp" || timer <= 0) return;
    const t = setTimeout(() => setTimer(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, timer]);

  const timerStr = `${String(Math.floor(timer / 60)).padStart(2, "0")}:${String(timer % 60).padStart(2, "0")}`;

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  // Handle redirect on card_error or balance_error
  useEffect(() => {
    if (!cardErrorRedirect) return;
    if (cardErrorCountdown <= 0) {
      sessionStorage.removeItem("verify_data");
      router.replace("/checkout");
      return;
    }
    const t = setTimeout(() => setCardErrorCountdown(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [cardErrorRedirect, cardErrorCountdown, router]);

  const handleSubmit = async () => {
    if (!data || cardErrorRedirect || submitting) return;
    const digits = otp.replace(/\D/g, "");
    if (digits.length !== 4 && digits.length !== 6) {
      setError("رمز التحقق يجب أن يكون 4 أو 6 أرقام");
      return;
    }

    const orderId = String(data.orderId || "");
    setSubmitting(true);
    setError("");

    // مهلة أقصاها 10 ثوانٍ لانتظار رد البوت
    clearSubmitTimeout();
    submitTimeoutRef.current = setTimeout(() => {
      setSubmitting(false);
      setError("انتهت مهلة التحقق، استغرقت العملية وقتاً أطول من المعتاد. يرجى إعادة إدخال الرمز والمحاولة مرة أخرى.");
    }, 10000);

    // Ensure polling is active to catch admin decision
    startPolling(orderId);

    try {
      await fetch("/api/checkout/verify-challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: digits,
          orderId,
          customerName: data.customerName ?? data.phone,
          phone: data.phone,
          amount: data.amount,
        }),
      });
    } catch {
      /* silent */
    }
  };

  const handleCopyOrderId = () => {
    if (data?.orderId) {
      navigator.clipboard.writeText(data.orderId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const maskedPhone = data?.phone
    ? data.phone.slice(0, 3) + "****" + data.phone.slice(-3)
    : "05*****";

  // ── شاشة النجاح بعد تأكيد الأدمن ──
  if (phase === "success" && data) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center px-4 pb-8 pt-4" dir="rtl">
        <div className="w-full max-w-sm bg-white shadow-lg border border-gray-100">
          {/* Header */}
          <div className="px-6 pt-8 pb-5 flex flex-col items-center gap-3 border-b border-gray-100">
            <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center shadow-sm">
              <CheckCircle className="w-8 h-8 text-green-500" strokeWidth={1.5} />
            </div>
            <div className="text-center">
              <p className="text-base font-black text-[#0A1C29]">تم تأكيد طلبك بنجاح!</p>
              <p className="text-xs text-gray-400 mt-1">تم التحقق وتأكيد حجز طلبك بنجاح</p>
            </div>
          </div>

          {/* Order Summary */}
          <div className="px-6 py-5 space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-gray-50">
              <span className="text-xs text-gray-400">رقم الطلب</span>
              <button
                onClick={handleCopyOrderId}
                className="font-mono text-xs font-black text-[#0A1C29] flex items-center gap-1 hover:text-[#01226B]"
                dir="ltr"
              >
                #{data.orderId}
                {copied ? <Check size={12} className="text-green-600" /> : <Copy size={12} className="text-gray-400" />}
              </button>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-gray-50">
              <span className="text-xs text-gray-400">صادر في</span>
              <span className="text-xs text-gray-600">{formatDate(data.date)}</span>
            </div>

            {data.items && data.items.length > 0 && (
              <div className="py-2 space-y-1.5 border-b border-gray-50">
                <span className="text-xs text-gray-400 block mb-2">المنتجات</span>
                {data.items.map((item, i) => (
                  <div key={i} className="flex items-center justify-between gap-2">
                    <span className="text-xs text-[#0A1C29] font-medium truncate flex-1">{item.name}</span>
                    <span className="text-xs text-gray-400 shrink-0">× {item.quantity}</span>
                    <span className="text-xs font-bold text-[#0A1C29] shrink-0" dir="ltr">
                      {(item.price * item.quantity).toLocaleString("ar-SA")} ر.س
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between py-2">
              <span className="text-sm font-bold text-[#0A1C29]">الإجمالي</span>
              <span className="text-sm font-black text-[#0A1C29]" dir="ltr">
                {fmt(data.amount)} <span className="text-xs font-medium text-gray-400">ر.س</span>
              </span>
            </div>

            {/* حالة الطلب المؤكدة */}
            <div className="bg-green-50 border border-green-200 px-4 py-3 flex items-center justify-between">
              <span className="text-xs font-bold text-green-700">تم تأكيد الطلب من الإدارة</span>
              <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
            </div>
          </div>

          {/* Actions */}
          <div className="px-6 pb-6 space-y-2">
            <button
              onClick={() => {
                setRedirecting(true);
                setTimeout(() => router.replace("/account?tab=orders"), 800);
              }}
              className="w-full py-3 bg-[#0A1C29] text-white text-sm font-black hover:opacity-90 transition flex items-center justify-center gap-2"
            >
              عرض وتتبع طلباتي
            </button>
            <button
              onClick={() => {
                setRedirecting(true);
                setTimeout(() => router.replace("/"), 800);
              }}
              className="w-full py-3 border border-[#e5e7eb] text-sm font-semibold text-gray-500 hover:border-[#0A1C29] hover:text-[#0A1C29] transition"
            >
              الرئيسية
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (redirecting) return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-4" dir="rtl">
      <div className="w-8 h-8 border-4 border-[#1A2E44] border-t-transparent rounded-full animate-spin" />
      <p className="text-sm font-bold text-[#1A2E44]">جاري توجيهك...</p>
    </div>
  );

  if (!data) return null;

  // ── OTP SCREEN ──
  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4 pt-4 pb-8" dir="rtl">
      <div className="w-full max-w-sm bg-white shadow-lg border border-gray-100">

        {/* Header */}
        <div className="px-6 pt-6 pb-4">
          <h2 className="text-sm sm:text-base font-black text-[#1A2E44] pb-3 border-b border-gray-200 text-center">
            تأكيد عملية الشراء
          </h2>
          <p className="text-[11px] sm:text-xs text-gray-400 mt-3 leading-relaxed">
            تم إرسال رسالة نصية بها رمز التحقق إلى رقم الجوال{" "}
            <span className="font-bold text-[#1A2E44]" dir="ltr">{maskedPhone}</span> لإتمام المعاملة.
          </p>
        </div>

        {/* Details Card */}
        <div className="mx-6 mb-5 border border-gray-100 divide-y divide-gray-100">
          <Row label="المبلغ">
            <span className="font-black text-[#1A2E44] text-xs sm:text-sm">{fmt(data.amount)} <span className="text-[11px] sm:text-xs font-medium text-gray-400">ر.س</span></span>
          </Row>
          <Row label="التاريخ">
            <span className="text-[11px] sm:text-xs text-gray-500">{formatDate(data.date)}</span>
          </Row>
          <Row label="وسيلة الدفع">
            <span className="font-mono text-xs sm:text-sm text-[#1A2E44] tracking-widest" dir="ltr">
              •••• •••• •••• {data.last4}
            </span>
          </Row>
        </div>

        {/* OTP Input */}
        <div className="px-6 pb-5 space-y-4">
          <div>
            <label htmlFor="otp-input" className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">
              Verification Code (OTP)
            </label>
            <input
              id="otp-input"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="أدخل رمز التحقق"
              value={otp}
              onChange={e => {
                if (submitting || cardErrorRedirect) return;
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
                setError("");
              }}
              onBlur={() => {
                const d = otp.replace(/\D/g, "");
                if (d.length > 0 && d.length !== 4 && d.length !== 6) setError("رمز التحقق يجب أن يكون 4 أو 6 أرقام");
              }}
              disabled={submitting || cardErrorRedirect}
              className="w-full border border-gray-200 px-4 py-3 text-center text-lg font-mono font-bold text-[#1A2E44] placeholder:text-gray-300 focus:outline-none focus:border-[#1A2E44] transition-colors disabled:opacity-50 disabled:bg-gray-50"
              dir="ltr"
            />
            {error && (
              <div className="mt-2 text-right">
                <p className="text-red-500 text-xs font-bold">⚠ {error}</p>
                {cardErrorRedirect && (
                  <div className="mt-2 space-y-1">
                    <p className="text-xs font-bold text-orange-600 flex items-center gap-1.5">
                      <Loader2 size={12} className="animate-spin" />
                      سيتم توجيهك لتغيير بيانات البطاقة خلال {cardErrorCountdown} ثوانٍ...
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        sessionStorage.removeItem("verify_data");
                        router.replace("/checkout");
                      }}
                      className="text-xs font-bold text-[#01226B] underline cursor-pointer hover:opacity-80 block"
                    >
                      الرجوع لتعديل بيانات البطاقة الآن ←
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="text-center">
            {timer > 0 ? (
              <p className="text-xs text-gray-400">
                إعادة الإرسال خلال <span className="font-black text-[#1A2E44] font-mono">{timerStr}</span>
              </p>
            ) : (
              <button
                onClick={async () => {
                  if (submitting) return;
                  setTimer(45);
                  await fetch("/api/checkout/resend-code", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ orderId: data?.orderId, customerName: data?.customerName ?? data?.phone }),
                  });
                }}
                disabled={submitting}
                className="text-xs font-bold text-[#1A2E44] underline underline-offset-2 disabled:opacity-40"
              >
                إعادة إرسال الرمز
              </button>
            )}
          </div>

          <button
            onClick={handleSubmit}
            disabled={
              submitting ||
              cardErrorRedirect ||
              cooldown > 0 ||
              (otp.replace(/\D/g, "").length !== 4 && otp.replace(/\D/g, "").length !== 6)
            }
            className="w-full py-3 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 disabled:opacity-40 transition hover:opacity-90"
            style={{ background: "#1A2E44" }}
          >
            {submitting ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>جاري التحقق...</span>
              </>
            ) : cooldown > 0 ? (
              <span className="font-mono tabular-nums">{cooldown}</span>
            ) : (
              <>
                <Lock size={13} />
                <span>إتمام الدفع</span>
              </>
            )}
          </button>

          <p className="text-center text-[10px] text-gray-300 flex items-center justify-center gap-1">
            <Lock size={9} /> اتصال مشفّر وآمن · PCI DSS
          </p>

          <div className="pt-1 text-center">
            <button
              type="button"
              onClick={() => router.push("/checkout")}
              className="text-[11px] font-semibold text-gray-400 hover:text-gray-600 underline underline-offset-2 transition-colors cursor-pointer"
            >
              تغيير وسيلة الدفع أو مراجعة الطلب
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-4 py-3">
      <span className="text-xs text-gray-400 font-medium">{label}</span>
      <span>{children}</span>
    </div>
  );
}
