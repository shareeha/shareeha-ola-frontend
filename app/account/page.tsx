"use client";

import { useState, useEffect, useCallback, Suspense, useRef, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import { useAuthStore } from "../store/authStore";
import { OrderTracker } from "../components/OrderTracker";
import {
  Search,
  RefreshCw,
  ShoppingBag,
  UserCheck,
  ShieldCheck,
  MapPin,
  Lock,
  Phone,
  Mail,
  User,
  X,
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
  };
  deliveryAddress?: { formattedAddress?: string };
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

const STATUS_STYLE: Record<string, { badge: string; dot: string }> = {
  pending: {
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500 animate-pulse",
  },
  confirmed: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500 animate-pulse",
  },
  processing: {
    badge: "bg-orange-50 text-orange-700 border-orange-200",
    dot: "bg-orange-500",
  },
  ready_to_ship: {
    badge: "bg-cyan-50 text-cyan-700 border-cyan-200",
    dot: "bg-cyan-500",
  },
  shipped: {
    badge: "bg-cyan-50 text-cyan-700 border-cyan-200",
    dot: "bg-cyan-500",
  },
  out_for_delivery: {
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
  },
  delivered: {
    badge: "bg-emerald-50 text-emerald-800 border-emerald-300",
    dot: "bg-emerald-600",
  },
  cancelled: {
    badge: "bg-red-50 text-red-600 border-red-200",
    dot: "bg-red-500",
  },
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

function Spinner({ sm }: { sm?: boolean }) {
  return (
    <span
      className={`border-2 border-[#086c80]/15 border-t-[#085769] rounded-full animate-spin inline-block ${
        sm ? "w-4 h-4" : "w-6 h-6"
      }`}
    />
  );
}

// ─── OrderCard ────────────────────────────────────────────────────────────────

function OrderCard({ order }: { order: Order }) {
  const st = STATUS_STYLE[order.status] ?? STATUS_STYLE.pending;
  const firstItem = order.items?.[0];
  const imgUrl = resolveImg(firstItem?.image);

  return (
    <div className="bg-white border border-[#e8ecef] rounded-2xl overflow-hidden hover:border-[#086c80]/30 transition-all shadow-xs group">
      <Link
        href={`/account/orders/${order.orderId || order._id}`}
        className="block focus-visible:outline-none"
        aria-label={`طلب رقم ${order.orderId}`}
      >
        {/* Order Header bar */}
        <div className="flex items-center justify-between gap-3 p-3.5 sm:p-4 bg-gradient-to-r from-slate-50 to-white border-b border-gray-100">
          <div className="flex flex-col gap-0.5">
            <span className="text-[11px] text-gray-400 font-medium">رقم الطلب</span>
            <span className="text-sm font-black text-[#086c80] font-mono tracking-wide" dir="ltr">
              #{order.orderId}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border ${st.badge}`}>
              <span className={`w-2 h-2 rounded-full ${st.dot}`} />
              {STATUS_LABEL[order.status] ?? order.status}
            </span>
          </div>
        </div>

        {/* Stepper Progress Bar */}
        <div className="px-3.5 sm:px-4 py-3 bg-[#fafbfc] border-b border-gray-100">
          <OrderTracker
            status={order.status}
            compact={true}
            shippingCompany={order.shipping?.companyName}
            trackingNumber={order.shipping?.trackingNumber}
            trackingUrl={order.shipping?.trackingUrl}
          />
        </div>

        {/* Products and Total */}
        <div className="p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="relative w-12 h-12 rounded-xl bg-[#f4f5f7] border border-[#ebebeb] flex items-center justify-center shrink-0 overflow-hidden">
              {imgUrl ? (
                <Image
                  src={imgUrl}
                  alt={firstItem?.name ?? "منتج"}
                  width={48}
                  height={48}
                  className="object-contain w-full h-full p-1 rounded-lg"
                  loading="lazy"
                  unoptimized
                />
              ) : (
                <ShoppingBag className="w-5 h-5 text-gray-400" />
              )}
              {order.status === "cancelled" && (
                <div className="absolute inset-x-0 bottom-0 bg-red-600 text-white text-[8px] font-black text-center py-0.5">
                  ملغي
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <p
                  className={`text-xs sm:text-sm font-bold ${
                    order.status === "cancelled" ? "line-through text-gray-400" : "text-[#086c80]"
                  } truncate`}
                >
                  {firstItem?.name || "طلب شريحة / باقة"}
                </p>
                {order.status === "cancelled" && (
                  <span className="inline-flex items-center text-[10px] font-black bg-red-100 text-red-700 border border-red-200 px-1.5 py-0.5 rounded shrink-0">
                    تم إلغاء المنتج
                  </span>
                )}
              </div>

              {/* Extra Items Thumbnails/Tags */}
              {order.items && order.items.length > 1 && (
                <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                  {order.items.slice(1, 4).map((it, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 text-[11px] bg-gray-50 border border-gray-200/80 px-2 py-0.5 rounded-lg text-gray-600 truncate max-w-[150px]"
                    >
                      <span className="truncate">{it.name}</span>
                      <span className="text-gray-400 shrink-0">×{it.quantity}</span>
                    </span>
                  ))}
                  {order.items.length > 4 && (
                    <span className="text-[10px] text-gray-400 font-bold">
                      +{order.items.length - 4} أخرى
                    </span>
                  )}
                </div>
              )}

              <p className="text-[11px] text-gray-400 mt-1">{fmtDate(order.createdAt)}</p>
            </div>
          </div>

          <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 pt-2 sm:pt-0 border-gray-100 shrink-0">
            <span
              className={`text-base font-black ${
                order.status === "cancelled" ? "text-gray-400 line-through" : "text-[#086c80]"
              } tabular-nums`}
              dir="ltr"
            >
              {fmtMoney(order.total)} <span className="text-xs font-semibold text-gray-400">ر.س</span>
            </span>
            <div className="text-[11px] font-bold text-[#086c80] group-hover:underline underline-offset-2 mt-0.5 flex items-center gap-1">
              <span>عرض التفاصيل الكاملة</span>
              <span>⟵</span>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}

// ─── InfoRow ──────────────────────────────────────────────────────────────────

function InfoRow({
  label,
  value,
  ltr,
  icon: Icon,
}: {
  label: string;
  value?: string;
  ltr?: boolean;
  icon?: any;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[11px] text-gray-400 font-medium flex items-center gap-1">
        {Icon && <Icon className="w-3 h-3 text-gray-400" />}
        <span>{label}</span>
      </span>
      <span className="text-sm font-semibold text-[#086c80]" dir={ltr ? "ltr" : undefined}>
        {value || "—"}
      </span>
    </div>
  );
}

// ─── Main Inner ───────────────────────────────────────────────────────────────

function AccountPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading, setUser, logout, initialized } = useAuthStore();

  const urlTab = searchParams.get("tab") === "orders" ? "orders" : "profile";
  const [tab, setTab] = useState<"profile" | "orders">(urlTab);

  const [logoutError, setLogoutError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const [editing, setEditing] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Orders State
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [ordersFetched, setOrdersFetched] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "delivered" | "cancelled">("all");
  const [lastRefreshedAt, setLastRefreshedAt] = useState<Date>(new Date());

  const isFetchingRef = useRef(false);
  const prevStatusesRef = useRef<Map<string, string>>(new Map());

  // Sync tab with URL
  useEffect(() => {
    const t = searchParams.get("tab");
    if (t === "orders") setTab("orders");
    else if (t === "profile") setTab("profile");
  }, [searchParams]);

  // Only redirect to login if on "profile" tab and not logged in!
  useEffect(() => {
    if (initialized && !loading && !user && tab === "profile") {
      router.replace("/auth?redirect=/account");
    }
  }, [initialized, loading, user, tab, router]);

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName || "");
      setLastName(user.lastName || "");
      setPhone(user.phone || "");
      // Claim guest orders silently in background
      fetch("/api/account/orders/claim", { method: "POST" }).catch(() => {});
    }
  }, [user]);

  // ─── Fetch Orders (Guest + Logged In) ────────────────────────────────────────
  const fetchOrders = useCallback(
    async (pageNum = 1, silent = false, query = "") => {
      if (isFetchingRef.current) return;
      isFetchingRef.current = true;
      if (!silent) setOrdersLoading(true);
      setOrdersError("");

      try {
        // Gather local pending orders IDs
        let localOrderIds: string[] = [];
        let localOrders: Order[] = [];
        try {
          const local = JSON.parse(localStorage.getItem("pending_orders") || "[]");
          if (Array.isArray(local)) {
            localOrders = local;
            localOrderIds = local.map((o: { orderId: string }) => o.orderId).filter(Boolean);
          }
        } catch {}

        const params = new URLSearchParams({
          page: String(pageNum),
          limit: "15",
          ...(localOrderIds.length > 0 ? { orderIds: localOrderIds.join(",") } : {}),
        });

        if (query.trim()) {
          const cleanQ = query.trim().replace(/^#/, "");
          if (/^\d{8,15}$/.test(cleanQ)) {
            params.set("phone", cleanQ);
          } else {
            params.set("orderIds", cleanQ);
          }
        }

        const res = await fetch(`/api/account/orders?${params.toString()}`);
        const data = await res.json();

        if (!res.ok) {
          if (!user && localOrders.length > 0) {
            setOrders(localOrders);
            setOrdersFetched(true);
            return;
          }
          if (!silent) setOrdersError(data.error || "حدث خطأ في جلب الطلبات");
          return;
        }

        const serverOrders: Order[] = Array.isArray(data.orders) ? data.orders : [];

        // Check for real-time status transitions to notify user
        if (prevStatusesRef.current.size > 0 && silent) {
          serverOrders.forEach((o) => {
            const prev = prevStatusesRef.current.get(o.orderId);
            if (prev && prev !== o.status) {
              toast.success(`🎉 تم تحديث حالة طلبك #${o.orderId} إلى: ${STATUS_LABEL[o.status] || o.status}`, {
                duration: 5000,
              });
            }
          });
        }

        // Store new statuses map
        const newMap = new Map<string, string>();
        serverOrders.forEach((o) => newMap.set(o.orderId, o.status));
        prevStatusesRef.current = newMap;

        // If user is guest, merge server orders with local orders
        if (!user) {
          const mergedMap = new Map<string, Order>();
          localOrders.forEach((o) => {
            if (o.orderId) mergedMap.set(o.orderId, o);
          });
          serverOrders.forEach((o) => {
            if (o.orderId) mergedMap.set(o.orderId, o);
          });

          try {
            const updatedList = Array.from(mergedMap.values());
            localStorage.setItem("pending_orders", JSON.stringify(updatedList.slice(0, 20)));
          } catch {}

          let finalList = Array.from(mergedMap.values());
          if (query.trim()) {
            const q = query.trim().toLowerCase().replace(/^#/, "");
            finalList = finalList.filter(
              (o) =>
                (o.orderId && o.orderId.toLowerCase().includes(q)) ||
                (o.whatsapp && o.whatsapp.includes(q)) ||
                (o.customer && o.customer.toLowerCase().includes(q))
            );
          }
          setOrders(finalList);
        } else {
          setOrders(serverOrders);
        }

        setTotalPages(data.pages || 1);
        setPage(pageNum);
        setOrdersFetched(true);
        setLastRefreshedAt(new Date());
      } catch {
        if (!silent) setOrdersError("حدث خطأ في تحميل الطلبات");
      } finally {
        if (!silent) setOrdersLoading(false);
        isFetchingRef.current = false;
      }
    },
    [user]
  );

  // Fetch initial on tab change
  useEffect(() => {
    if (tab === "orders" && !ordersFetched && !ordersLoading) {
      fetchOrders(1);
    }
  }, [tab, ordersFetched, ordersLoading, fetchOrders]);

  // Background auto-refresh polling every 12 seconds (only when visible and relevant orders exist)
  useEffect(() => {
    if (tab !== "orders") return;
    const hasLocalOrders = () => {
      try {
        const local = JSON.parse(localStorage.getItem("pending_orders") || "[]");
        return Array.isArray(local) && local.length > 0;
      } catch {
        return false;
      }
    };
    if (!user && !searchQuery.trim() && !hasLocalOrders()) return;

    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      fetchOrders(page, true, searchQuery);
    }, 15000);
    return () => clearInterval(interval);
  }, [tab, page, searchQuery, user, fetchOrders]);

  const handleTabChange = (t: "profile" | "orders") => {
    if (t === "profile" && !user) {
      router.push("/auth?redirect=/account");
      return;
    }
    setTab(t);
    router.replace(`/account?tab=${t}`, { scroll: false });
  };

  const handleSave = async () => {
    const cleanFirst = firstName.trim();
    const cleanLast = lastName.trim();
    const cleanPhone = phone.replace(/\s/g, "");

    if (!cleanFirst || cleanFirst.length < 2) {
      setSaveError("الاسم الأول يجب أن يكون حرفين على الأقل");
      return;
    }
    if (!cleanLast || cleanLast.length < 2) {
      setSaveError("اسم العائلة يجب أن يكون حرفين على الأقل");
      return;
    }
    if (!cleanPhone || cleanPhone.length < 8) {
      setSaveError("أدخل رقم جوال صحيح");
      return;
    }
    if (changePasswordOpen && newPassword) {
      if (newPassword.length < 6) {
        setSaveError("كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل");
        return;
      }
      if (!currentPassword) {
        setSaveError("أدخل كلمة المرور الحالية لتأكيد التغيير");
        return;
      }
    }

    setSaveError("");
    setSaveSuccess(false);
    setSaving(true);

    try {
      const payload: Record<string, string> = {
        firstName: cleanFirst,
        lastName: cleanLast,
        phone: cleanPhone,
      };

      if (changePasswordOpen && newPassword) {
        payload.newPassword = newPassword;
        payload.currentPassword = currentPassword;
      }

      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setSaveError(data.error || "حدث خطأ، حاول مرة أخرى");
        toast.error(data.error || "حدث خطأ في حفظ البيانات");
        return;
      }

      if (data.user) {
        setUser(data.user);
      }
      setEditing(false);
      setChangePasswordOpen(false);
      setCurrentPassword("");
      setNewPassword("");
      setSaveSuccess(true);
      toast.success("تم تحديث بياناتك بنجاح ✅");
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch {
      setSaveError("حدث خطأ أثناء الاتصال بالخادم، حاول مرة أخرى");
      toast.error("تعذر الاتصال بالخادم");
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditing(false);
    setSaveError("");
    setChangePasswordOpen(false);
    setCurrentPassword("");
    setNewPassword("");
    if (user) {
      setFirstName(user.firstName || "");
      setLastName(user.lastName || "");
      setPhone(user.phone || "");
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    setLogoutError("");
    try {
      await logout();
      toast.success("تم تسجيل الخروج");
      window.location.href = "/";
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : "تعذر تسجيل الخروج");
      setLoggingOut(false);
    }
  };

  // Find latest registered shipping address if available
  const latestAddress = useMemo(() => {
    const withAddress = orders.find(
      (o) => o.deliveryAddress?.formattedAddress || o.address
    );
    return withAddress?.deliveryAddress?.formattedAddress || withAddress?.address || null;
  }, [orders]);

  // Filtered orders by status
  const displayedOrders = useMemo(() => {
    if (statusFilter === "all") return orders;
    if (statusFilter === "active") {
      return orders.filter(
        (o) => o.status !== "delivered" && o.status !== "cancelled"
      );
    }
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  if (!initialized || loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );

  const initials =
    `${user?.firstName?.[0] ?? ""}${user?.lastName?.[0] ?? ""}`.toUpperCase() || "ز";
  const displayName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(" ")
    : "زائر المتجر";

  return (
    <div className="min-h-screen flex flex-col items-center px-3 sm:px-4 py-8 sm:py-12 bg-[#f2fafb]" dir="rtl">
      <div className="w-full max-w-[720px] space-y-4">
        <header className="mb-6 text-center">
          <span className="text-sm font-bold text-[#08758c]">بنده للشرايح</span>
          <h1 className="mt-1 text-2xl font-extrabold text-[#1B2026]">طلباتي وتتبع الشحنات</h1>
        </header>
        {/* ── Hero Profile / Guest Card ── */}
        <div className="bg-white border border-[#d9e9ec] rounded-2xl p-4 sm:p-5 flex flex-wrap gap-3 items-center justify-between shadow-sm">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-[#086c80] text-white flex items-center justify-center text-base font-black shrink-0 select-none shadow-sm">
              {user ? initials : "🛒"}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-base font-black text-[#086c80] truncate">{displayName}</p>
                {!user ? (
                  <span className="text-[10px] font-bold bg-cyan-50 text-cyan-800 border border-cyan-100 px-2 py-0.5 rounded-full">
                    تتبّع بدون تسجيل
                  </span>
                ) : (
                  <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <UserCheck className="w-3 h-3" />
                    حساب موثق
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 break-words mt-1" dir={user ? "ltr" : undefined}>
                {user ? user.email : "يتم حفظ وتتبع طلباتك تلقائياً برقم جهازك ورقم الطلب"}
              </p>
            </div>
          </div>

          {!user && (
            <Link
              href="/auth?redirect=/account?tab=orders"
              className="text-xs font-bold text-[#08758c] hover:text-cyan-700 bg-cyan-50/70 border border-cyan-100 px-3 py-2 rounded-xl transition shrink-0 whitespace-nowrap"
            >
              تسجيل الدخول
            </Link>
          )}
        </div>

        {/* ── Tabs container ── */}
        <div className="bg-white border border-[#d9e9ec] rounded-2xl overflow-hidden shadow-xs">
          {/* Tab headers */}
          <div className="flex border-b border-gray-100">
            {(["orders", "profile"] as const).map((t) => {
              if (t === "profile" && !user) return null; // Only show profile tab if logged in
              return (
                <button
                  key={t}
                  onClick={() => handleTabChange(t)}
                  className={`flex-1 py-3.5 text-xs sm:text-sm font-black transition-all border-b-2 -mb-px flex items-center justify-center gap-2 ${
                    tab === t
                      ? "border-[#086c80] text-[#086c80] bg-gray-50/40"
                      : "border-transparent text-gray-400 hover:text-gray-600"
                  }`}
                >
                  {t === "orders" ? (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>طلباتي والتتبع</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>بياناتي الشخصية</span>
                    </>
                  )}
                </button>
              );
            })}
          </div>

          <div className="p-4 sm:p-5">
            {/* ── Profile (Logged In Only) ── */}
            {tab === "profile" && user && (
              <div className="space-y-5">
                {saveSuccess && (
                  <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-xl animate-in fade-in">
                    <span className="text-green-500 text-base">✓</span> تم حفظ وتحديث البيانات بنجاح
                  </div>
                )}
                {saveError && (
                  <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
                    {saveError}
                  </div>
                )}

                {!editing ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3 p-4 bg-gray-50/70 border border-gray-100 rounded-xl">
                      <InfoRow label="الاسم الأول" value={user.firstName} icon={User} />
                      <InfoRow label="اسم العائلة" value={user.lastName} icon={User} />
                    </div>
                    <div className="p-4 bg-gray-50/70 border border-gray-100 rounded-xl space-y-4">
                      <InfoRow label="البريد الإلكتروني" value={user.email} icon={Mail} ltr />
                      <InfoRow label="رقم الجوال المسجل" value={user.phone || "—"} icon={Phone} ltr />
                    </div>

                    {/* Registered Delivery Address if found */}
                    {latestAddress && (
                      <div className="p-4 bg-cyan-50/50 border border-cyan-100 rounded-xl">
                        <div className="flex items-start gap-2.5">
                          <MapPin className="w-4 h-4 text-[#08758c] mt-0.5 shrink-0" />
                          <div>
                            <span className="text-[11px] text-gray-500 font-medium block">
                              عنوان التوصيل المسجل بالطلبات
                            </span>
                            <p className="text-xs sm:text-sm font-bold text-[#086c80] mt-0.5 leading-relaxed">
                              {latestAddress}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    <button
                      onClick={() => setEditing(true)}
                      className="w-full py-3 bg-[#086c80] hover:bg-[#124b56] text-white text-sm font-bold transition rounded-xl shadow-xs"
                    >
                      تعديل البيانات
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4 animate-in fade-in duration-150">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label htmlFor="acc-fn" className="text-xs font-semibold text-gray-700">
                          الاسم الأول <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="acc-fn"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          className="w-full px-3 py-2.5 border border-gray-300 text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-100 focus:border-[#086c80] bg-white transition"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label htmlFor="acc-ln" className="text-xs font-semibold text-gray-700">
                          اسم العائلة <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="acc-ln"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          className="w-full px-3 py-2.5 border border-gray-300 text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-100 focus:border-[#086c80] bg-white transition"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">البريد الإلكتروني</label>
                      <div className="w-full px-3 py-2.5 border border-gray-200 text-sm bg-gray-50 rounded-xl text-gray-500 font-mono" dir="ltr">
                        {user.email}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="acc-phone" className="text-xs font-semibold text-gray-700">
                        رقم الجوال <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="acc-phone"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        dir="ltr"
                        inputMode="tel"
                        className="w-full px-3 py-2.5 border border-gray-300 text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-100 focus:border-[#086c80] bg-white transition"
                      />
                    </div>

                    {/* Change password toggle */}
                    <div className="pt-2 border-t border-gray-100">
                      <button
                        type="button"
                        onClick={() => setChangePasswordOpen(!changePasswordOpen)}
                        className="text-xs font-bold text-[#086c80] hover:underline flex items-center gap-1.5"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>{changePasswordOpen ? "إلغاء تغيير كلمة المرور" : "تغيير كلمة المرور؟"}</span>
                      </button>

                      {changePasswordOpen && (
                        <div className="mt-3 space-y-3 p-3.5 bg-gray-50 border border-gray-200 rounded-xl animate-in fade-in">
                          <div className="space-y-1.5">
                            <label className="text-xs font-medium text-gray-700">كلمة المرور الحالية</label>
                            <input
                              type="password"
                              value={currentPassword}
                              onChange={(e) => setCurrentPassword(e.target.value)}
                              placeholder="••••••••"
                              className="w-full px-3 py-2 border border-gray-300 text-sm rounded-xl focus:outline-none focus:border-[#086c80] bg-white"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-xs font-medium text-gray-700">كلمة المرور الجديدة</label>
                            <input
                              type="password"
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                              placeholder="6 أحرف على الأقل"
                              className="w-full px-3 py-2 border border-gray-300 text-sm rounded-xl focus:outline-none focus:border-[#086c80] bg-white"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex-1 py-3 bg-[#086c80] hover:bg-[#124b56] text-white text-sm font-semibold transition disabled:opacity-60 flex items-center justify-center gap-2 rounded-xl shadow-xs"
                      >
                        {saving ? <Spinner sm /> : "حفظ التعديلات"}
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        disabled={saving}
                        className="px-4 py-3 border border-gray-200 text-sm rounded-xl text-gray-600 hover:bg-gray-50 transition"
                      >
                        إلغاء
                      </button>
                    </div>
                  </div>
                )}

                <div className="pt-2 border-t border-gray-100">
                  {logoutError && <p role="alert" className="mb-3 text-sm text-red-600">{logoutError}</p>}
                  <button
                    onClick={handleLogout}
                    disabled={loggingOut}
                    aria-busy={loggingOut}
                    className="w-full py-3 text-sm font-bold text-red-600 border border-red-200 hover:bg-red-50 transition rounded-xl"
                  >
                    {loggingOut ? "جاري تسجيل الخروج…" : "تسجيل الخروج"}
                  </button>
                </div>
              </div>
            )}

            {/* ── Orders Tab ── */}
            {tab === "orders" && (
              <div className="space-y-4">
                {/* Search & Refresh Actions Bar */}
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="ابحث برقم الطلب (مثال: #123456) أو رقم الجوال..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") fetchOrders(1, false, searchQuery);
                      }}
                      className="w-full pr-9 pl-9 py-2 text-xs sm:text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-[#086c80] bg-white transition"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => {
                          setSearchQuery("");
                          fetchOrders(1, false, "");
                        }}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5 rounded-full"
                        title="مسح البحث"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => fetchOrders(page, false, searchQuery)}
                      disabled={ordersLoading}
                      className="px-3.5 py-2 text-xs font-bold text-[#086c80] bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl flex items-center gap-1.5 transition disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${ordersLoading ? "animate-spin" : ""}`} />
                      <span>تحديث الحالات</span>
                    </button>
                  </div>
                </div>

                {/* Filter Pills */}
                {orders.length > 0 && (
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
                    <button
                      onClick={() => setStatusFilter("all")}
                      className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
                        statusFilter === "all"
                          ? "bg-[#086c80] text-white shadow-xs"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      الكل ({orders.length})
                    </button>
                    <button
                      onClick={() => setStatusFilter("active")}
                      className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
                        statusFilter === "active"
                          ? "bg-[#08758c] text-white shadow-xs"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      قيد المعالجة (
                      {orders.filter((o) => o.status !== "delivered" && o.status !== "cancelled").length}
                      )
                    </button>
                    <button
                      onClick={() => setStatusFilter("delivered")}
                      className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
                        statusFilter === "delivered"
                          ? "bg-emerald-600 text-white shadow-xs"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      المسلمة ({orders.filter((o) => o.status === "delivered").length})
                    </button>
                    <button
                      onClick={() => setStatusFilter("cancelled")}
                      className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
                        statusFilter === "cancelled"
                          ? "bg-red-600 text-white shadow-xs"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      الملغية ({orders.filter((o) => o.status === "cancelled").length})
                    </button>
                  </div>
                )}

                {/* Live Tracking Indicator */}
                <div className="flex items-center justify-between text-[11px] text-gray-400 px-1">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                    <span>التحديث المباشر لحالة الشحن نشط تلقائياً</span>
                  </span>
                  <span>
                    آخر فحص:{" "}
                    {lastRefreshedAt.toLocaleTimeString("ar-SA", {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })}
                  </span>
                </div>

                {ordersLoading && (
                  <div className="flex flex-col items-center justify-center py-14 gap-2">
                    <Spinner />
                    <p className="text-xs text-gray-400 font-medium">جاري فحص وتحديث مسار الشحنات...</p>
                  </div>
                )}

                {ordersError && (
                  <div className="bg-red-50 border border-red-200 text-red-600 text-xs sm:text-sm p-3.5 rounded-xl">
                    {ordersError}
                  </div>
                )}

                {!ordersLoading && !ordersError && ordersFetched && orders.length === 0 && (
                  <div className="text-center py-16 space-y-3 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200 p-6">
                    <div className="w-16 h-16 rounded-full bg-white shadow-xs border border-gray-100 flex items-center justify-center mx-auto text-2xl">
                      🛍️
                    </div>
                    <p className="text-sm font-black text-[#086c80]">لا توجد طلبات مسجلة حاليًا</p>
                    <p className="text-xs text-gray-400 max-w-sm mx-auto leading-relaxed">
                      إذا قمت بإجراء طلب للتو، تأكد من كتابة رقم الطلب أو رقم الجوال في شريط البحث أعلاه.
                    </p>
                    <Link
                      href="/"
                      className="inline-block mt-2 px-5 py-2.5 bg-[#086c80] text-white text-xs font-bold rounded-xl hover:opacity-90 transition shadow-xs"
                    >
                      تصفح المنتجات والشرائح الآن
                    </Link>
                  </div>
                )}

                {!ordersLoading && displayedOrders.length > 0 && (
                  <div className="space-y-3.5">
                    {displayedOrders.map((order) => (
                      <OrderCard key={order._id || order.orderId} order={order} />
                    ))}
                  </div>
                )}

                {/* If filter resulted in 0 */}
                {!ordersLoading && orders.length > 0 && displayedOrders.length === 0 && (
                  <div className="text-center py-10 text-xs text-gray-400">
                    لا توجد طلبات تطابق الفلتر المحدد.{" "}
                    <button
                      onClick={() => setStatusFilter("all")}
                      className="text-[#08758c] font-bold underline"
                    >
                      عرض كل الطلبات
                    </button>
                  </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-3 pt-4 border-t border-gray-100">
                    <button
                      onClick={() => fetchOrders(page - 1, false, searchQuery)}
                      disabled={page <= 1 || ordersLoading}
                      className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-semibold disabled:opacity-40 hover:bg-gray-50 transition"
                    >
                      السابق
                    </button>
                    <span className="text-xs font-medium text-gray-500">
                      صفحة {page} من {totalPages}
                    </span>
                    <button
                      onClick={() => fetchOrders(page + 1, false, searchQuery)}
                      disabled={page >= totalPages || ordersLoading}
                      className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-semibold disabled:opacity-40 hover:bg-gray-50 transition"
                    >
                      التالي
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Export ───────────────────────────────────────────────────────────────────

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <span className="w-6 h-6 border-2 border-[#086c80]/15 border-t-[#085769] rounded-full animate-spin inline-block" />
        </div>
      }
    >
      <AccountPageInner />
    </Suspense>
  );
}
