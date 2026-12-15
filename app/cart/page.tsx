"use client";

import { useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  ShoppingBag, 
  ArrowLeft, 
  ArrowRight, 
  Trash2,
  Truck
} from "lucide-react";
import { useCartStore } from "../store/cartStore";
import CartItem from "./components/CartItem";
import { pushBeginCheckout } from "../lib/gtmEvents";

const fmt = (n: number) => n.toLocaleString("en-US");

export default function CartPage() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const removeItem = useCartStore((s) => s.removeItem);
  const updateQty = useCartStore((s) => s.updateQty);
  const totalPrice = useCartStore((s) => s.totalPrice);
  const totalItems = useCartStore((s) => s.totalItems);
  const clear = useCartStore((s) => s.clear);
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);

  if (!mounted) return null;

  const total = totalPrice();
  const count = totalItems();

  // Calculate total original price & total savings
  const totalOriginal = items.reduce((sum, item) => {
    const orig = item.product.originalPrice || item.product.price || 0;
    return sum + orig * item.qty;
  }, 0);
  const totalSavings = totalOriginal > total ? totalOriginal - total : 0;

  const handleProceedToCheckout = () => {
    if (items.length === 0) return;
    try {
      pushBeginCheckout({
        currency: "SAR",
        value: total,
        items: items.map((i) => ({
          item_id: String(i.product._id),
          item_name: i.product.name,
          price: i.product.salePrice ?? i.product.originalPrice ?? i.product.price,
          quantity: i.qty,
          item_brand: i.product.brand,
          item_category: i.product.category,
        })),
      });
    } catch {}
    router.push("/checkout");
  };

  // ── الحالة 1: السلة فارغة ──
  if (items.length === 0) {
    return (
      <main className="min-h-[75vh] flex flex-col items-center justify-center px-4 py-12 text-center" dir="rtl">
        <div className="relative mb-5">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center bg-slate-50 border border-slate-200/80 shadow-2xs">
            <ShoppingBag className="w-9 h-9 sm:w-11 sm:h-11 text-[#01226B]/60" strokeWidth={1.5} />
          </div>
          <span className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center text-xs">
            ✨
          </span>
        </div>

        <div className="space-y-1.5 max-w-sm mb-5">
          <h1 className="text-lg sm:text-xl font-black text-slate-900">
            سلة المشتريات فارغة
          </h1>
          <p className="text-xs sm:text-[13px] text-slate-500 leading-relaxed">
            لم تقم بإضافة أي باقة حتى الآن. تصفح أحدث الباقات والعروض المتاحة.
          </p>
        </div>

        <Link
          href="/all-products"
          prefetch={false}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#01226B] hover:bg-[#005AAD] text-white text-xs sm:text-sm font-bold shadow-xs hover:shadow-md transition-all"
        >
          <span>تصفح جميع الباقات</span>
          <ArrowLeft className="w-4 h-4" />
        </Link>
      </main>
    );
  }

  // ── الحالة 2: السلة تحتوي على منتجات ──
  return (
    <main className="min-h-screen bg-slate-50/50 py-5 sm:py-8" dir="rtl">
      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 lg:px-8">
        
        {/* ── عنوان الصفحة وزر تفريغ السلة (بدون السطر المرقم) ── */}
        <div className="flex items-center justify-between gap-3 mb-4 sm:mb-6">
          <div className="flex items-center gap-2">
            <h1 className="text-lg sm:text-2xl font-black text-slate-900">
              سلة التسوق
            </h1>
            <span className="text-[11px] sm:text-xs font-bold text-[#005AAD] bg-sky-50 border border-sky-200/80 px-2 sm:px-2.5 py-0.5 rounded-full">
              {count} {count === 1 ? "باقة" : count === 2 ? "باقتين" : "باقات"}
            </span>
          </div>

          {/* زر تفريغ السلة */}
          <button
            onClick={clear}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-rose-600 transition-colors p-1.5 rounded-lg cursor-pointer"
            title="حذف جميع العناصر"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">تفريغ السلة</span>
          </button>
        </div>

        {/* ── تقسيم الصفحة إلى عمودين (المنتجات + ملخص الطلب) - ريسبونسيف بالكامل ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start">
          
          {/* العمود الأيمن: قائمة عناصر السلة */}
          <div className="lg:col-span-8 space-y-2.5 sm:space-y-3">
            {items.map(({ product, qty }) => (
              <CartItem
                key={product._id}
                product={product}
                qty={qty}
                onUpdateQty={updateQty}
                onRemove={removeItem}
              />
            ))}

            {/* متابعة التسوق */}
            <div className="pt-2">
              <Link
                href="/all-products"
                prefetch={false}
                className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-[#005AAD] hover:text-[#01226B] transition-colors py-1.5"
              >
                <ArrowRight className="w-3.5 h-3.5" />
                <span>متابعة التسوق واختيار باقات أخرى</span>
              </Link>
            </div>
          </div>

          {/* العمود الأيسر: ملخص الطلب وزر الدفع فقط */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            
            {/* بطاقة ملخص الحساب */}
            <div className="rounded-2xl sm:rounded-3xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-xs space-y-3.5">
              <h2 className="text-xs sm:text-sm font-black text-slate-900 pb-2.5 border-b border-slate-100 flex items-center justify-between">
                <span>ملخص الطلب</span>
                <span className="text-[11px] font-semibold text-slate-400">({count} عناصر)</span>
              </h2>

              <div className="space-y-2 text-xs sm:text-[13px]">
                
                {/* المجموع الفرعي */}
                <div className="flex items-center justify-between text-slate-600">
                  <span>مجموع الباقات</span>
                  <span className="font-bold text-slate-900 font-mono">
                    {fmt(totalOriginal > 0 ? totalOriginal : total)} ريال
                  </span>
                </div>

                {/* الخصم إن وجد */}
                {totalSavings > 0 && (
                  <div className="flex items-center justify-between text-rose-600">
                    <span>خصم العروض</span>
                    <span className="font-bold font-mono">
                      - {fmt(totalSavings)} ريال
                    </span>
                  </div>
                )}

                {/* الشحن والتوصيل */}
                <div className="flex items-center justify-between text-slate-600">
                  <span className="flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>التوصيل</span>
                  </span>
                  <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md text-[11px]">
                    مجاني
                  </span>
                </div>

                {/* الضريبة */}
                <div className="flex items-center justify-between text-slate-500 text-[11px] pt-0.5">
                  <span>ضريبة القيمة المضافة</span>
                  <span className="text-slate-400">مشمولة 15%</span>
                </div>

              </div>

              {/* الإجمالي النهائي */}
              <div className="pt-3 border-t border-slate-100">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs sm:text-sm font-black text-slate-900">
                    الإجمالي النهائي:
                  </span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-xl sm:text-2xl font-black text-slate-900 font-mono tabular-nums leading-none">
                      {fmt(total)}
                    </span>
                    <span className="text-xs sm:text-sm font-black text-[#4f2892]">
                      ريال
                    </span>
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  السعر شامل ضريبة القيمة المضافة والتوصيل
                </p>
              </div>

              {/* زر إتمام الدفع والانتقال للشيك أوت */}
              <button
                onClick={handleProceedToCheckout}
                className="w-full h-11 sm:h-12 flex items-center justify-center gap-2 rounded-xl sm:rounded-2xl bg-[#01226B] hover:bg-[#005AAD] text-white font-black text-xs sm:text-sm transition-all shadow-xs hover:shadow-md active:scale-98 cursor-pointer"
              >
                <span>متابعة الشراء وإتمام الدفع</span>
                <ArrowLeft className="w-4 h-4" />
              </button>

            </div>

          </aside>

        </div>

      </div>
    </main>
  );
}
