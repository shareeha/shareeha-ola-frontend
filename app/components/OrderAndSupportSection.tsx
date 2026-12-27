"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Truck, Search, Loader2, AlertCircle, ArrowLeft, History } from "lucide-react";

interface RecentOrder {
  orderId: string;
  _id?: string;
  status?: string;
  total?: number;
}

export default function OrderAndSupportSection({
  standalone = false,
  whatsapp,
  phone,
}: {
  standalone?: boolean;
  whatsapp?: string;
  phone?: string;
}) {
  const Heading = standalone ? 'h1' : 'h3';
  const router = useRouter();
  const [orderQuery, setOrderQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [recentOrder, setRecentOrder] = useState<RecentOrder | null>(null);

  // Check local device for recent orders
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("pending_orders") || "[]");
      if (Array.isArray(stored) && stored.length > 0 && stored[0]?.orderId) {
        setRecentOrder(stored[0]);
      }
    } catch {}
  }, []);

  // Normalize numbers and strip symbols
  const normalizeInput = (str: string) => {
    return str
      .trim()
      .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d).toString())
      .replace(/^[#＃]/, "")
      .trim();
  };

  const handleTrack = async (targetId?: string) => {
    const raw = targetId || orderQuery;
    const cleanId = normalizeInput(raw);

    if (!cleanId) {
      setErrorMessage("يرجى إدخال رقم الطلب أو رقم الجوال المسجل");
      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      // 1. Search via the orders API
      const res = await fetch(`/api/account/orders/${encodeURIComponent(cleanId)}`);
      const data = await res.json();

      if (res.ok && data?.order) {
        const order = data.order;
        const validOrderId = order.orderId || order._id;

        // Save/sync into local storage for quick access
        try {
          const local = JSON.parse(localStorage.getItem("pending_orders") || "[]");
          const filtered = local.filter((o: RecentOrder) => o.orderId !== order.orderId);
          localStorage.setItem("pending_orders", JSON.stringify([order, ...filtered].slice(0, 20)));
        } catch {}

        // Smoothly navigate to the order tracking page
        router.push(`/account/orders/${encodeURIComponent(validOrderId)}`);
        return;
      }

      // 2. Check local storage fallback
      try {
        const local = JSON.parse(localStorage.getItem("pending_orders") || "[]");
        const found = local.find(
          (o: RecentOrder) => o.orderId === cleanId || o._id === cleanId
        );
        if (found) {
          router.push(`/account/orders/${encodeURIComponent(found.orderId || found._id)}`);
          return;
        }
      } catch {}

      // If neither backend nor local has the order
      setErrorMessage(
        data?.error || "لم يتم العثور على طلب بهذا الرقم. يرجى التأكد من كتابة رقم الطلب أو رقم الجوال بشكل صحيح."
      );
    } catch {
      setErrorMessage("تعذر الاتصال بخدمة التتبع حالياً، يرجى المحاولة بعد لحظات");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleTrack();
  };

  return (
    <section dir="rtl" className={standalone ? "w-full" : "w-full py-6 rounded-3xl bg-[#e7f7fa]"}>
      <div className={standalone ? "w-full" : "max-w-xl mx-auto px-4 sm:px-6"}>
        
        {/* Order Tracker Card */}
        <div className="p-5 sm:p-7 rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 shadow-2xs text-center flex flex-col items-center transition-all">
          
          <div className="w-11 h-11 rounded-2xl bg-[#ddf6fb] text-[#08758c] flex items-center justify-center mb-3">
            <Truck className="w-5 h-5" />
          </div>

          <Heading className="text-lg sm:text-xl font-extrabold text-[#1B2026] mb-2">
            تتبّع طلبك من بنده للشرايح
          </Heading>
          <p className="text-xs text-gray-500 mb-5 leading-relaxed max-w-md">
            أدخل رقم الطلب أو رقم الجوال لمعرفة آخر تحديث لشحنتك.
          </p>

          <form onSubmit={handleSubmit} className="w-full max-w-md">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  aria-label="رقم الطلب أو رقم الجوال" placeholder="رقم الطلب أو رقم الجوال"
                  value={orderQuery}
                  onChange={(e) => {
                    setOrderQuery(e.target.value);
                    if (errorMessage) setErrorMessage("");
                  }}
                  disabled={loading}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-gray-800 outline-none focus:border-slate-500 focus:bg-white transition-all disabled:opacity-50"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 rounded-xl bg-[#08758c] hover:bg-[#075a6b] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all shadow-2xs hover:shadow-xs disabled:opacity-50 cursor-pointer shrink-0"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-slate-300" />
                    <span>جاري التتبع...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    <span>تتبع الطلب</span>
                  </>
                )}
              </button>
            </div>

            {/* Error Message Alert */}
            {errorMessage && (
              <div className="mt-3.5 p-3 rounded-xl bg-rose-50 border border-rose-200/80 text-rose-700 text-xs text-right flex items-start gap-2 animate-in fade-in duration-200">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <span className="font-bold block">{errorMessage}</span>
                  <span className="text-[11px] text-rose-500 mt-0.5 block">
                    يمكنك التأكد من رقم الطلب من رسالة تأكيد الشراء أو التواصل معنا للمساعدة.
                  </span>
                </div>
              </div>
            )}

            {/* Quick Recent Order Chip (High-Logic Feature) */}
            {recentOrder && !errorMessage && (
              <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600 bg-slate-50/80 px-3 py-2 rounded-xl border border-slate-200/60">
                <div className="flex items-center gap-2">
                  <History className="w-3.5 h-3.5 text-slate-400" />
                  <span>طلبك الأخير:</span>
                  <span dir="ltr" className="font-bold text-slate-900 tabular-nums">
                    #{recentOrder.orderId}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleTrack(recentOrder.orderId)}
                  disabled={loading}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100/80 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                >
                  <span>تتبع مباشر</span>
                  <ArrowLeft className="w-3 h-3" />
                </button>
              </div>
            )}

          </form>

        </div>

      </div>
    </section>
  );
}

