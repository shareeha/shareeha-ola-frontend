"use client";

import { useState, useEffect, Suspense } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Clock3,
  Package,
  Truck,
  MapPin,
  UserRound,
  ReceiptText,
  ShoppingBag,
  CircleAlert,
  Copy,
  ExternalLink,
  History,
  Calendar,
  type LucideIcon,
} from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "";

function resolveImg(src?: string | null) {
  if (!src) return null;
  return src.startsWith("http") ? src : API ? `${API}${src}` : src;
}

// ─── Types ────────────────────────────────────────────────────────────────────

type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "ready_to_ship"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

type OrderItem = {
  productId?: string;
  name: string;
  price: number;
  quantity: number;
  image?: string | null;
};

type Order = {
  _id: string;
  orderId: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  statusHistory?: { status: string; changedAt: string; changedBy: string }[];
  createdAt: string;
  updatedAt?: string;
  installmentType?: "full" | "installment";
  months?: number;
  monthlyPayment?: number;
  downPayment?: number;
  customer?: string;
  whatsapp?: string;
  nationalId?: string;
  address?: string;
  shipping?: {
    companyId?: string;
    companyName?: string;
    logo?: string;
    price?: number;
    isFree?: boolean;
    deliveryMinDays?: number;
    deliveryMaxDays?: number;
    trackingNumber?: string | null;
    trackingUrl?: string | null;
    region?: string;
    city?: string;
  };
  deliveryAddress?: {
    formattedAddress?: string;
    city?: string;
    district?: string;
    street?: string;
    buildingNumber?: string;
    postalCode?: string;
  };
};

// ─── Status config ────────────────────────────────────────────────────────────

const STATUS_LABEL: Record<string, string> = {
  pending: "قيد المراجعة",
  confirmed: "تم تأكيد الطلب",
  processing: "جاري التجهيز",
  ready_to_ship: "جاهز للشحن",
  shipped: "تم الشحن",
  out_for_delivery: "خرج للتسليم",
  delivered: "تم التسليم",
  cancelled: "ملغي",
};

const STATUS_DESCRIPTION: Record<OrderStatus, string> = {
  pending: "طلبك وصلنا، وجاري مراجعة التفاصيل واعتماد الطلب.",
  confirmed: "تم تأكيد طلبك بنجاح من قبل الإدارة، والخطوة التالية هي التجهيز للشحن.",
  processing: "نعمل حالياً على فحص وتجهيز الشريحة/المنتج في المستودع.",
  ready_to_ship: "طلبك جاهز تماماً، وبانتظار استلامه من قبل مندوب شركة الشحن.",
  shipped: "تم تسليم الشحنة لشركة النقل وهي في طريقها إلى منطقتك.",
  out_for_delivery: "الشحنة مع مندوب التوصيل وسيقوم بالتواصل معك لتسليمها اليوم.",
  delivered: "تم تسليم الشحنة واستلام الطلب بنجاح. سعداء بخدمتك!",
  cancelled: "تم إلغاء هذا الطلب. يمكنك التواصل مع خدمة العملاء لأي استفسار.",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmtDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("ar-SA", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function fmtMoney(n: number) {
  return Number(n || 0).toLocaleString("ar-SA", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

// ─── Components ───────────────────────────────────────────────────────────────

function Row({
  label,
  value,
  ltr,
  bold,
}: {
  label: string;
  value: string;
  ltr?: boolean;
  bold?: boolean;
}) {
  return (
    <div
      className={`flex items-start justify-between gap-4 py-3 ${
        bold ? "mt-2 border-t border-[#1B2026]/10 pt-4" : ""
      }`}
    >
      <span className="text-xs sm:text-sm text-[#526970] shrink-0">{label}</span>
      <span
        className={`min-w-0 break-words text-left text-[#1B2026] ${
          bold ? "text-base sm:text-lg font-bold" : "text-xs sm:text-sm font-semibold"
        }`}
        dir={ltr ? "ltr" : undefined}
      >
        {value}
      </span>
    </div>
  );
}

function Section({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: LucideIcon;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[#1B2026]/10 bg-white p-5 sm:p-6 shadow-xs">
      <div className="mb-4 flex items-center gap-2.5">
        <Icon className="h-[18px] w-[18px] text-[#526970]" aria-hidden="true" />
        <h2 className="text-base font-bold text-[#1B2026]">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function Spinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f2fafb]">
      <span className="w-8 h-8 border-2 border-[#0A1C29]/15 border-t-[#0A1C29] rounded-full animate-spin inline-block" />
    </div>
  );
}

// ─── Inner Component ─────────────────────────────────────────────────────────

function OrderDetailInner() {
  const rawParams = useParams();
  const orderId = (typeof rawParams?.orderId === "string" ? rawParams.orderId : Array.isArray(rawParams?.orderId) ? rawParams?.orderId?.[0] : "") || "";
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedTrack, setCopiedTrack] = useState(false);

  const handleCopyTracking = (num: string) => {
    navigator.clipboard.writeText(num);
    setCopiedTrack(true);
    setTimeout(() => setCopiedTrack(false), 2000);
  };

  useEffect(() => {
    let isMounted = true;

    async function load() {
      if (!orderId) return;
      try {
        const res = await fetch(`/api/account/orders/${encodeURIComponent(orderId)}`);
        const data = await res.json();
        if (!isMounted) return;
        if (res.ok && (data.order || data)) {
          setOrder(data.order || data);
          return;
        }

        // Local storage fallback for guest visitors
        try {
          const local = JSON.parse(localStorage.getItem("pending_orders") || "[]");
          const found = local.find(
            (o: { orderId: string; _id?: string }) =>
              o.orderId === orderId || o._id === orderId
          );
          if (found && isMounted) {
            setOrder(found);
            return;
          }
        } catch {}

        if (isMounted) setError(data.error || "حدث خطأ في تحميل الطلب");
      } catch {
        // Fallback to local storage
        try {
          const local = JSON.parse(localStorage.getItem("pending_orders") || "[]");
          const found = local.find(
            (o: { orderId: string; _id?: string }) =>
              o.orderId === orderId || o._id === orderId
          );
          if (found && isMounted) {
            setOrder(found);
            return;
          }
        } catch {}
        if (isMounted) setError("حدث خطأ في تحميل الطلب");
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    load();

    // Auto-refresh polling every 10 seconds to catch Admin confirmation in real-time
    const interval = setInterval(async () => {
      if (!orderId) return;
      try {
        const res = await fetch(`/api/account/orders/${encodeURIComponent(orderId)}`);
        if (res.ok) {
          const data = await res.json();
          if (data.order && isMounted) {
            setOrder(data.order);
            // Sync with local pending_orders
            try {
              const local = JSON.parse(localStorage.getItem("pending_orders") || "[]");
              const idx = local.findIndex((o: { orderId: string }) => o.orderId === data.order.orderId);
              if (idx !== -1) {
                local[idx] = { ...local[idx], status: data.order.status };
                localStorage.setItem("pending_orders", JSON.stringify(local));
              }
            } catch {}
          }
        }
      } catch {}
    }, 10000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [orderId]);

  if (loading) return <Spinner />;

  if (error || !order) {
    return (
      <div className="min-h-screen bg-[#f2fafb] flex flex-col items-center justify-center gap-4 px-4" dir="rtl">
        <CircleAlert className="h-10 w-10 text-[#526970]" aria-hidden="true" />
        <p className="text-base font-bold text-[#1B2026]">{error || "الطلب غير موجود"}</p>
        <Link href="/account?tab=orders" className="text-sm font-semibold underline underline-offset-2 text-[#1B2026]">
          العودة لطلباتي
        </Link>
      </div>
    );
  }

  const shippingPrice = order.shipping?.price ?? 0;
  const isFree = order.shipping?.isFree || shippingPrice === 0;
  const isInstallment = order.installmentType === "installment";
  const items = order.items || [];
  const subtotal = items.reduce((s, i) => s + (Number(i.price) || 0) * (Number(i.quantity) || 1), 0);
  const address = order.deliveryAddress?.formattedAddress || order.address;
  const trackingNumber = order.shipping?.trackingNumber;
  const trackingUrl = order.shipping?.trackingUrl;
  const shippingCompany = order.shipping?.companyName;

  const currentStep =
    order.status === "delivered"
      ? 3
      : ["processing", "ready_to_ship", "shipped", "out_for_delivery"].includes(order.status)
      ? 2
      : order.status === "confirmed"
      ? 1
      : 0;

  const steps = [
    { title: "مراجعة الطلب", icon: Clock3 },
    { title: "تأكيد الطلب", icon: Check },
    { title: "التجهيز والشحن", icon: Truck },
    { title: "التسليم", icon: Package },
  ];

  const statusStyle =
    order.status === "cancelled"
      ? "bg-red-50 text-red-700 border-red-200"
      : order.status === "pending"
      ? "bg-amber-50 text-amber-700 border-amber-200"
      : order.status === "confirmed" || order.status === "delivered"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : "bg-cyan-50 text-cyan-700 border-cyan-200";

  return (
    <main className="min-h-[70vh] bg-[#f2fafb] text-[#1B2026] pb-16" dir="rtl">
      <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10 lg:py-12">
        {/* Back Link */}
        <Link
          href="/account?tab=orders"
          className="mb-6 inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-[#526970] transition-colors hover:text-[#1B2026]"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          العودة لطلباتي
        </Link>

        {/* Top Order Header */}
        <header className="mb-7 flex flex-wrap items-start justify-between gap-4 sm:mb-8 bg-white p-5 sm:p-6 rounded-2xl border border-[#1B2026]/10 shadow-xs">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold">تفاصيل وتتبع الطلب</h1>
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#526970] sm:text-sm">
              <span>
                رقم الطلب: <bdi className="font-bold text-[#086c80] font-mono">#{order.orderId}</bdi>
              </span>
              <span className="h-3 w-px bg-[#1B2026]/15" aria-hidden="true" />
              <time dateTime={order.createdAt}>{fmtDate(order.createdAt)}</time>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold border ${statusStyle}`}>
              <span className="h-2 w-2 rounded-full bg-current" aria-hidden="true" />
              {STATUS_LABEL[order.status] ?? order.status}
            </span>
          </div>
        </header>

        {/* Tracking Card with Live Stepper */}
        <section
          aria-labelledby="tracking-title"
          className={`mb-6 rounded-2xl border p-5 sm:p-7 shadow-xs ${
            order.status === "cancelled"
              ? "border-red-200 bg-gradient-to-b from-red-50/70 to-white"
              : "border-[#1B2026]/10 bg-white"
          }`}
        >
          <div className="flex items-start gap-3">
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                order.status === "cancelled" ? "bg-red-100 text-red-600" : "bg-[#f2fafb] text-[#526970]"
              }`}
            >
              {order.status === "cancelled" ? <CircleAlert className="h-5 w-5" /> : <Truck className="h-5 w-5" />}
            </span>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 id="tracking-title" className={`text-base font-bold ${order.status === "cancelled" ? "text-red-900" : "text-[#086c80]"}`}>
                  {order.status === "cancelled" ? "تم إلغاء هذا الطلب" : "مراحل مسار الشحنة"}
                </h2>
                {order.status === "cancelled" && (
                  <span className="bg-red-100 text-red-700 border border-red-200 text-xs font-bold px-2 py-0.5 rounded-full">
                    ملغي من قبل الإدارة
                  </span>
                )}
              </div>
              <p
                className={`mt-1 text-sm leading-relaxed ${
                  order.status === "cancelled" ? "text-red-700" : "text-[#526970]"
                }`}
                role="status"
              >
                {STATUS_DESCRIPTION[order.status]}
              </p>
            </div>
          </div>

          {/* Stepper Progress Bar */}
          {order.status !== "cancelled" && (
            <ol aria-label="مراحل الطلب" className="mt-7 grid grid-cols-4 border-t border-[#1B2026]/[0.07] pt-6 sm:mt-6">
              {steps.map(({ title, icon: Icon }, index) => {
                const complete = index < currentStep || order.status === "delivered";
                const active = index === currentStep;
                return (
                  <li key={title} aria-current={active ? "step" : undefined} className="relative flex flex-col items-center text-center">
                    {index < steps.length - 1 && (
                      <span
                        aria-hidden="true"
                        className={`absolute right-1/2 top-[18px] h-px w-full ${
                          index < currentStep ? "bg-[#086c80]" : "bg-[#E4EAF2]"
                        }`}
                      />
                    )}
                    <span
                      className={`relative z-[1] flex h-9 w-9 items-center justify-center rounded-full border-4 border-white ${
                        complete || active ? "bg-[#086c80] text-white" : "bg-[#EEF2F7] text-[#71839B]"
                      }`}
                    >
                      {complete ? <Check className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
                    </span>
                    <span className={`mt-2 px-1 text-[11px] leading-tight sm:text-sm ${active || complete ? "font-bold text-[#086c80]" : "text-[#526970]"}`}>
                      {title}
                    </span>
                    <span className="mt-1 text-[10px] text-[#526970] sm:text-xs">
                      {complete ? "مكتمل ✓" : active ? "المرحلة الحالية" : "قادمًا"}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}

          {/* Detailed Shipment Waybill Banner if available */}
          {trackingNumber && (
            <div className="mt-6 pt-5 border-t border-gray-100 bg-gradient-to-r from-cyan-50/70 to-cyan-50/40 border border-cyan-200/80 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-[#08758c] text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Truck className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs text-cyan-900 font-semibold block">
                    شركة الشحن المسؤولة: <strong>{shippingCompany || "الشحن السريع"}</strong>
                  </span>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs font-bold text-gray-700">رقم البوليصة:</span>
                    <span className="text-base font-mono font-black text-cyan-950 bg-white/80 border border-cyan-200 px-2.5 py-0.5 rounded-lg" dir="ltr">
                      {trackingNumber}
                    </span>
                    <button
                      onClick={() => handleCopyTracking(trackingNumber)}
                      className="p-1.5 text-cyan-700 hover:text-cyan-900 bg-white/60 hover:bg-white border border-cyan-200 rounded-lg transition"
                      title="نسخ رقم البوليصة"
                    >
                      {copiedTrack ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                    </button>
                    {copiedTrack && <span className="text-xs font-bold text-emerald-600 animate-in fade-in">تم النسخ ✓</span>}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end md:self-auto">
                {trackingUrl ? (
                  <a
                    href={trackingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-[#08758c] hover:bg-cyan-700 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl transition shadow-xs"
                  >
                    <span>تتبع الشحنة مباشرة</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                ) : (
                  <span className="text-xs text-gray-500 font-medium">
                    يمكنك تتبع الشحنة برقم البوليصة عبر موقع {shippingCompany || "الناقل"}
                  </span>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Main Grid: Left Details & Right Summary */}
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-6">
            {/* Products List */}
            <Section title="المنتجات في هذا الطلب" icon={ShoppingBag}>
              {order.status === "cancelled" && (
                <div className="mb-4 bg-red-50 border border-red-200/80 rounded-xl p-3 flex items-center gap-2 text-red-700 text-xs font-bold">
                  <CircleAlert className="w-4 h-4 shrink-0 text-red-600" />
                  <span>تم إلغاء منتجات هذا الطلب من قبل الإدارة</span>
                </div>
              )}
              <div className="divide-y divide-[#1B2026]/[0.07]">
                {items.map((item, i) => {
                  const imgUrl = resolveImg(item.image);
                  return (
                    <div key={i} className="flex items-start gap-4 py-4 first:pt-1 last:pb-0">
                      <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#1B2026]/[0.06] bg-[#f2fafb] sm:h-20 sm:w-20">
                        {imgUrl ? (
                          <Image
                            src={imgUrl}
                            alt={item.name}
                            width={80}
                            height={80}
                            className="h-full w-full object-contain p-2"
                            loading="lazy"
                            unoptimized
                          />
                        ) : (
                          <Package className="h-7 w-7 text-[#bfd8de]" aria-hidden="true" />
                        )}
                        {order.status === "cancelled" && (
                          <div className="absolute inset-x-0 bottom-0 bg-red-600 text-white text-[9px] font-bold text-center py-0.5">
                            ملغي
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className={`text-sm font-bold leading-6 ${order.status === "cancelled" ? "line-through text-gray-400" : "text-gray-900"}`}>
                            {item.name}
                          </p>
                          {order.status === "cancelled" && (
                            <span className="bg-red-100 text-red-700 border border-red-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                              تم الإلغاء
                            </span>
                          )}
                        </div>
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs text-[#526970]">
                            الكمية: {item.quantity} <span className="mx-1.5 text-[#bfd8de]">·</span> {fmtMoney(item.price)} ر.س للقطعة
                          </p>
                          <p className={`text-sm font-bold tabular-nums ${order.status === "cancelled" ? "line-through text-gray-400" : "text-[#086c80]"}`}>
                            {fmtMoney(item.price * item.quantity)} <span className="text-xs font-normal text-[#526970]">ر.س</span>
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Section>

            {/* Tracking Timeline & Status History */}
            {order.statusHistory && order.statusHistory.length > 0 && (
              <Section title="سجل التتبع وتحديثات الحالة" icon={History}>
                <div className="relative pl-2 pr-4 border-r-2 border-cyan-100 space-y-5 py-2 mr-2">
                  {order.statusHistory.map((item, index) => {
                    const isLatest = index === order.statusHistory!.length - 1;
                    return (
                      <div key={index} className="relative flex items-start gap-3">
                        {/* Dot on the vertical line */}
                        <div
                          className={`absolute -right-[23px] top-1 w-3.5 h-3.5 rounded-full border-2 border-white ring-2 ${
                            isLatest ? "bg-[#08758c] ring-cyan-300" : "bg-gray-300 ring-gray-100"
                          }`}
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className={`text-xs font-bold ${isLatest ? "text-cyan-900 font-black" : "text-gray-700"}`}>
                              {STATUS_LABEL[item.status] || item.status}
                            </span>
                            <span className="text-[11px] text-gray-400 flex items-center gap-1" dir="ltr">
                              <Calendar className="w-3 h-3 text-gray-400" />
                              {fmtDate(item.changedAt)}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                            {STATUS_DESCRIPTION[item.status as OrderStatus] || "تم تحديث حالة الطلب"}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Section>
            )}

            {/* Delivery Details */}
            {(address || order.shipping?.companyName) && (
              <Section title="بيانات التوصيل والشحن" icon={MapPin}>
                {address && (
                  <div className="mb-3">
                    <p className="mb-1 text-xs text-[#526970]">عنوان التوصيل المسجل</p>
                    <p className="text-sm font-semibold leading-relaxed text-gray-800">{address}</p>
                  </div>
                )}
                {order.shipping?.companyName && (
                  <div className={address ? "border-t border-[#1B2026]/[0.07] pt-2" : ""}>
                    <Row label="شركة الشحن" value={order.shipping.companyName} />
                    <Row label="تكلفة الشحن" value={isFree ? "شحن مجاني" : `${fmtMoney(shippingPrice)} ر.س`} />
                    {order.shipping.deliveryMinDays != null && order.shipping.deliveryMaxDays != null && (
                      <Row
                        label="مدة التوصيل المتوقعة"
                        value={`من ${order.shipping.deliveryMinDays} إلى ${order.shipping.deliveryMaxDays} أيام عمل`}
                      />
                    )}
                  </div>
                )}
              </Section>
            )}

            {/* Customer Details */}
            {(order.customer || order.whatsapp || order.nationalId) && (
              <Section title="بيانات المستلم" icon={UserRound}>
                <div className="divide-y divide-[#1B2026]/[0.07]">
                  {order.customer && <Row label="اسم العميل" value={order.customer} />}
                  {order.whatsapp && <Row label="رقم الجوال / واتساب" value={order.whatsapp} ltr />}
                  {order.nationalId && <Row label="رقم الهوية / الإقامة" value={order.nationalId} ltr />}
                </div>
              </Section>
            )}
          </div>

          {/* Right Summary Column */}
          <aside className="min-w-0 lg:sticky lg:top-24 space-y-4">
            <Section title="ملخص الحساب والدفع" icon={ReceiptText}>
              <div className="mb-4 flex items-center justify-between rounded-xl bg-[#f2fafb] px-4 py-3 text-xs sm:text-sm font-medium">
                <span className="text-[#526970]">نظام السداد</span>
                <span className="font-bold text-[#086c80]">
                  {isInstallment ? "تقسيط دفعات ميسرة" : "دفع فوري كامل"}
                </span>
              </div>
              {isInstallment && (
                <div className="mb-3 border-b border-[#1B2026]/[0.07] pb-3 space-y-1">
                  {!!order.months && <Row label="مدة التقسيط" value={`${order.months} أشهر`} />}
                  {order.monthlyPayment != null && (
                    <Row label="القسط الشهري" value={`${fmtMoney(order.monthlyPayment)} ر.س`} />
                  )}
                  {order.downPayment != null && order.downPayment > 0 && (
                    <Row label="الدفعة الأولى" value={`${fmtMoney(order.downPayment)} ر.س`} />
                  )}
                </div>
              )}
              <Row label="مجموع المنتجات" value={`${fmtMoney(subtotal)} ر.س`} />
              <Row label="تكلفة الشحن" value={isFree ? "مجاني" : `${fmtMoney(shippingPrice)} ر.س`} />
              <Row label="الإجمالي النهائي" value={`${fmtMoney(order.total)} ر.س`} bold />
            </Section>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default function OrderDetailPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <OrderDetailInner />
    </Suspense>
  );
}
