"use client";

import { useEffect, useRef, useState } from "react";
import { 
  Star, 
  CheckCircle2, 
  MessageSquare, 
  Plus, 
  ChevronRight, 
  ChevronLeft, 
  Quote,
  X, 
} from "lucide-react";

export interface Review {
  _id: string;
  name: string;
  comment: string;
  rating: number;
  gender?: string;
  city?: string;
  createdAt: string;
}

const SAUDI_CITIES = [
  "الرياض",
  "جدة",
  "الدمام",
  "مكة المكرمة",
  "المدينة المنورة",
  "الخبر",
  "القصيم",
  "تبوك",
  "أبها",
  "الطائف",
  "حائل",
  "الأحساء"
];

function Stars({ 
  rating, 
  interactive = false, 
  size = 14,
  onRate 
}: { 
  rating: number; 
  interactive?: boolean; 
  size?: number; 
  onRate?: (n: number) => void;
}) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <button
          key={s}
          aria-label={s + ' من 5'}
          type="button"
          disabled={!interactive}
          onClick={() => onRate?.(s)}
          className={interactive ? "p-1 transition-transform hover:scale-125 cursor-pointer" : "cursor-default"}
        >
          <Star
            style={{ width: size, height: size }}
            className={s <= rating ? "text-amber-400 fill-amber-400" : "text-slate-200 fill-slate-200"}
          />
        </button>
      ))}
    </div>
  );
}

export default function CustomerReviews({ initialReviews }: { initialReviews?: Review[] }) {
  const [retryReviews, setRetryReviews] = useState<Review[]>();
  const reviews = initialReviews ?? retryReviews ?? [];
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", city: "الرياض", comment: "", rating: 5 });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Keep the existing display fallback for an empty list, retry failed reads only.
  useEffect(() => {
    if (initialReviews !== undefined) return;
    const controller = new AbortController();
    fetch("/api/reviews", { signal: controller.signal })
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((data) => {
        const list = Array.isArray(data) ? data : Array.isArray(data?.reviews) ? data.reviews : [];
        if (!controller.signal.aborted) setRetryReviews(list);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [initialReviews]);

  const rail = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(0);
  const [last, setLast] = useState(0);

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const sync = () => {
      const step = el.firstElementChild?.getBoundingClientRect().width || 1;
      const end = el.scrollWidth - el.clientWidth;
      setLast(Math.round(end / step));
      setPosition(Math.round(Math.abs(el.scrollLeft) / step));
    };
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    el.addEventListener("scroll", sync, { passive: true });
    sync();
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", sync);
    };
  }, [reviews.length]);

  function slide(direction: number) {
    const el = rail.current;
    if (!el) return;
    const step = el.firstElementChild?.getBoundingClientRect().width || 0;
    const next = (position + direction + last + 1) % (last + 1);
    el.scrollTo({ left: -next * step, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  // Handle Review Submission
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.comment.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setSubmitted(true);
        setShowModal(false);
        setForm({ name: "", city: "الرياض", comment: "", rating: 5 });
      }
    } catch {}
    setSubmitting(false);
  }

  const avg = reviews.length
    ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10
    : 0;

  return (
    <section id="reviews" dir="rtl" aria-labelledby="reviews-heading" className="scroll-mt-24 bg-[#eff9fb] py-9 text-[#1b2026] sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 id="reviews-heading" className="text-[21px] font-extrabold sm:text-3xl">تجاربكم مع بنده للشرايح</h2>
            {reviews.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <strong className="text-xl tabular-nums">{avg.toFixed(1)}</strong>
                <Stars rating={Math.round(avg)} size={17}/>
                <span className="border-s border-[#bfdce2] ps-2 text-xs font-semibold text-slate-600">{reviews.length} تقييم</span>
              </div>
            )}
          </div>
          <button type="button" onClick={() => setShowModal(true)}
            className="flex items-center justify-center gap-2 rounded-full bg-[#10acd2] px-5 py-2.5 text-sm font-bold transition hover:bg-[#40afcd]">
            <Plus size={17}/> أضف تقييمك
          </button>
        </div>
        {submitted && <p role="status" className="mb-4 flex items-center gap-2 rounded-xl bg-white p-4 text-sm text-emerald-800">
          <CheckCircle2 size={18}/>شكراً لمشاركتك! سيظهر تقييمك بعد المراجعة.
        </p>}
        {!reviews.length && <p role="status" className="rounded-2xl bg-white p-6 text-center text-sm text-slate-600">
          {initialReviews === undefined && !retryReviews ? "تعذر تحميل التقييمات حاليًا" : "كن أول من يشارك تجربته"}
        </p>}
        <div ref={rail} className="-mx-1.5 flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {reviews.map((review, i) => (
            <div key={review._id} className="w-[92%] shrink-0 snap-start px-1.5 only:w-full sm:w-1/2 lg:w-1/3">
              <article className="flex h-full min-h-52 flex-col rounded-[22px] border border-[#daebee] bg-white p-5 shadow-[0_4px_10px_#15455206] sm:p-6">
                <div className="flex items-center justify-between">
                  <Stars rating={review.rating} size={16}/>
                  <Quote aria-hidden size={28} className="rotate-180 fill-[#c4ebf3] text-[#c4ebf3]"/>
                </div>
                <blockquote dir="auto" className="my-4 max-h-40 flex-1 overflow-y-auto whitespace-pre-line text-sm font-medium leading-7 text-slate-700 [overflow-wrap:anywhere]">{review.comment}</blockquote>
                <footer className="flex items-center gap-2.5 border-t border-slate-100 pt-4">
                  <span aria-hidden className={"grid size-10 shrink-0 place-items-center rounded-full text-lg font-bold " + ["bg-cyan-50 text-cyan-800","bg-teal-50 text-teal-800","bg-indigo-50 text-indigo-800"][i % 3]}>
                    {review.name.trim().charAt(0) || "ع"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-bold">{review.name || "عميل"}</h3>
                    {review.city && <p className="mt-1 truncate text-xs text-slate-500">{review.city}</p>}
                  </div>
                  {Number.isFinite(Date.parse(review.createdAt)) && <time dateTime={review.createdAt} className="text-[11px] text-slate-500">
                    {new Date(review.createdAt).toLocaleDateString("ar-EG", {day:"numeric", month:"short", year:"numeric",timeZone:"Asia/Riyadh"})}
                  </time>}
                </footer>
              </article>
            </div>
          ))}
        </div>
        {last > 0 && <div className="mt-2 flex items-center justify-center gap-4">
          <button type="button" aria-label="التقييم السابق" onClick={() => slide(-1)} className="grid size-10 place-items-center rounded-full border border-[#c8e4ea] bg-white text-[#086c80] hover:bg-cyan-100"><ChevronRight size={20}/></button>
          <div className="h-1.5 w-28 overflow-hidden rounded-full bg-[#d1e9ef]">
            <div className="h-full rounded-full bg-[#08758c] transition-all" style={{width: ((position + 1) / (last + 1)) * 100 + "%"}}/>
          </div>
          <button type="button" aria-label="التقييم التالي" onClick={() => slide(1)} className="grid size-10 place-items-center rounded-full border border-[#c8e4ea] bg-white text-[#086c80] hover:bg-cyan-100"><ChevronLeft size={20}/></button>
        </div>}
      </div>
      {/* Review Submission Modal */}
      {showModal && (
        <div 
          className="fixed inset-0 z-[1000] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setShowModal(false)}
        >
          <div 
            className="bg-white rounded-3xl p-6 sm:p-7 max-w-md max-h-[90dvh] overflow-y-auto w-full shadow-2xl relative border border-slate-100"
            onClick={(e) => e.stopPropagation()}
            dir="rtl"
          >
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="absolute top-4 left-4 text-gray-400 hover:text-gray-700 p-1.5 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="إغلاق النافذة"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-2">
              <MessageSquare className="w-5 h-5 text-[#076e85]" />
              <h3 className="text-base sm:text-lg font-black text-[#1B2026]">
                شاركنا تجربتك وتقييمك
              </h3>
            </div>
            <p className="text-xs text-gray-500 mb-5">
              رأيك يساعد آلاف العملاء في اختيار الباقة والخدمة المناسبة
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  الاسم الكامل:
                </label>
                <input
                  type="text"
                  placeholder="مثال: عبد العزيز الشمري"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 outline-none focus:border-[#10ACD2] transition-colors"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  المدينة:
                </label>
                <select
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 outline-none focus:border-[#10ACD2] transition-colors"
                >
                  {SAUDI_CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  تقييمك للخدمة والسرعة:
                </label>
                <div className="flex items-center gap-3 p-2 bg-slate-50 rounded-xl border border-slate-100">
                  <Stars rating={form.rating} interactive size={22} onRate={(s) => setForm({ ...form, rating: s })} />
                  <span className="text-xs font-bold text-[#076e85]">({form.rating} من 5 نجوم)</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  تجربتك وملاحظاتك:
                </label>
                <textarea
                  placeholder="كيف كانت سرعة التوصيل؟ التفعيل؟ استقرار الإنترنت؟"
                  value={form.comment}
                  onChange={(e) => setForm({ ...form, comment: e.target.value })}
                  rows={4}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 outline-none focus:border-[#10ACD2] transition-colors resize-none"
                  required
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 rounded-xl bg-[#1B2026] hover:bg-[#076e85] text-white text-xs font-bold shadow-xs hover:shadow-sm transition-all disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? "جاري الإرسال..." : "إرسال التقييم"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 text-gray-700 text-xs font-bold hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </section>
  );
}
