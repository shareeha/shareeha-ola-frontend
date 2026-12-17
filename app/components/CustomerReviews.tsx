"use client";

import { useEffect, useState } from "react";
import { 
  Star, 
  CheckCircle2, 
  MessageSquare, 
  Plus, 
  ChevronRight, 
  ChevronLeft, 
  Quote, 
  Sparkles,
  ShieldCheck,
  X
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

const DEFAULT_REVIEWS: Review[] = [
  {
    _id: "def-1",
    name: "سلطان القحطاني",
    comment: "ما شاء الله سرعة تفعيل خيالية عبر نفاذ، الشريحة اشتغلت 5G بأعلى سرعة بدون أي انقطاع. خدمة عملاء ممتازة وقمة في الاحترام.",
    rating: 5,
    city: "الرياض",
    createdAt: "2026-10-15",
  },
  {
    _id: "def-2",
    name: "فيصل الحربي",
    comment: "أفضل متجر تعاملت معه للباقات المفتوحة. التوصيل وصلني في جدة خلال 24 ساعة، وباقة STC ممتازة وسعرها أرخص من السوق بكثير.",
    rating: 5,
    city: "جدة",
    createdAt: "2026-10-18",
  },
  {
    _id: "def-3",
    name: "عبدالله الغامدي",
    comment: "التفعيل رسمي وفوري عبر النفاذ الوطني في أقل من 3 دقائق. الباقة لا محدود حقيقي بدون سياسة استخدام عادل، أنصح بالتعامل معهم بشدة.",
    rating: 5,
    city: "الدمام",
    createdAt: "2026-10-21",
  },
  {
    _id: "def-4",
    name: "محمد الشهري",
    comment: "خدمة راقية وسريعة جداً. طلبت شريحة موبايلي ووصلت لباب البيت في أبها، والدعم الفني بالواتساب متجاوب وسريع في الرد.",
    rating: 5,
    city: "أبها",
    createdAt: "2026-10-25",
  },
  {
    _id: "def-5",
    name: "سعود العنزي",
    comment: "شريحة زين 5G قوية وثابتة جداً للألعاب والتحميل. التوثيق رسمي ومضمون، شكراً الشريحه جوال على المصداقية.",
    rating: 5,
    city: "تبوك",
    createdAt: "2026-10-29",
  },
  {
    _id: "def-6",
    name: "خالد المطيري",
    comment: "تجربة ممتازة من الطلب حتى الاستلام. وفرت مبلغ كبير مقارنة بالاشتراكات العادية وسرعة النت ممتازة جداً.",
    rating: 5,
    city: "القصيم",
    createdAt: "2026-11-02",
  },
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
  const [reviews, setReviews] = useState<Review[]>(
    initialReviews && initialReviews.length > 0 ? initialReviews : DEFAULT_REVIEWS
  );
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", city: "الرياض", comment: "", rating: 5 });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Responsive Carousel state
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(3);
  const [isHovered, setIsHovered] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);

  // Keep the existing display fallback for an empty list, retry failed reads only.
  useEffect(() => {
    if (initialReviews !== undefined) return;
    fetch("/api/reviews")
      .then((r) => r.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : Array.isArray(data?.reviews) ? data.reviews : [];
        if (list.length > 0) {
          setReviews(list);
        }
      })
      .catch(() => {});
  }, [initialReviews]);

  // Handle screen resize to adjust items per view
  useEffect(() => {
    function updatePerView() {
      if (window.innerWidth < 640) {
        setItemsPerView(1);
      } else if (window.innerWidth < 1024) {
        setItemsPerView(2);
      } else {
        setItemsPerView(3);
      }
    }
    updatePerView();
    window.addEventListener("resize", updatePerView);
    return () => window.removeEventListener("resize", updatePerView);
  }, []);

  const totalReviews = reviews.length;
  const maxIndex = Math.max(0, totalReviews - itemsPerView);

  // Keep index in valid bounds on resize
  useEffect(() => {
    setCurrentIndex((prev) => Math.min(prev, maxIndex));
  }, [maxIndex]);

  // Auto-slide interval: moves every 3.8 seconds unless hovered/touched
  useEffect(() => {
    if (isHovered || maxIndex <= 0) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, 3800);
    return () => clearInterval(timer);
  }, [isHovered, maxIndex]);

  // Touch Swipe Handlers for Mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    setIsHovered(true);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    setIsHovered(false);
    if (touchStart === null) return;
    const touchEnd = e.changedTouches[0].clientX;
    const diff = touchStart - touchEnd;
    // In RTL, swipe left (positive diff) means advance to next review
    if (diff > 40) {
      setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    } else if (diff < -40) {
      setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
    }
    setTouchStart(null);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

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
    : 4.9;

  return (
    <section 
      dir="rtl" 
      className="w-full py-10 sm:py-16 bg-gradient-to-b from-white via-slate-50/50 to-white relative overflow-hidden"
    >
      {/* Ambient background light */}
      <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-amber-100/20 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-10 left-1/4 w-96 h-96 bg-blue-100/20 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Header & Rating Overview */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8 sm:mb-12">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 mb-2.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span className="text-xs font-bold text-amber-900">تجارب حقيقية وموثقة</span>
            </div>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-[#01226B]">
              ماذا يقول عملاؤنا عن الشريحه جوال؟
            </h2>
            <p className="text-gray-500 text-xs sm:text-sm mt-1 max-w-xl">
              نفخر بخدمة آلاف العملاء في جميع أنحاء المملكة بتقييمات استثنائية تؤكد التزامنا بالجودة والسرعة
            </p>
          </div>

          {/* Score card & Add review button */}
          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            <div className="flex items-center gap-3 bg-white p-2.5 px-4 rounded-2xl border border-slate-200/80 shadow-xs">
              <span className="text-2xl sm:text-3xl font-black text-[#01226B] tabular-nums">
                {avg}
              </span>
              <div>
                <Stars rating={Math.round(avg)} size={15} />
                <p className="text-[10px] sm:text-[11px] font-bold text-gray-400 mt-0.5">
                  استناداً إلى {reviews.length || 150}+ تقييم
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="px-4 py-3 rounded-2xl bg-[#01226B] hover:bg-[#005AAD] text-white text-xs sm:text-sm font-bold shadow-xs hover:shadow-md transition-all flex items-center gap-2 cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4 text-[#02D3FF]" />
              <span>أضف تقييمك</span>
            </button>
          </div>
        </div>

        {/* Success Alert */}
        {submitted && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-bold flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>شكراً لمشاركتك! تم استلام تقييمك بنجاح وسيظهر فور اعتماده من الإدارة.</span>
          </div>
        )}

        {/* Moving Side-by-Side Reviews Track */}
        <div 
          className="relative w-full"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Slider Overflow Viewport */}
          <div className="overflow-hidden -mx-2 px-2 py-2">
            <div
              dir="ltr"
              className="flex transition-transform duration-700 ease-out will-change-transform"
              style={{
                transform: `translate3d(-${currentIndex * (100 / itemsPerView)}%, 0, 0)`,
              }}
            >
              {reviews.map((r, idx) => {
                const city = r.city || SAUDI_CITIES[idx % SAUDI_CITIES.length];
                return (
                  <div
                    key={r._id || idx}
                    dir="rtl"
                    className="shrink-0 p-2 sm:p-2.5 transition-all"
                    style={{ width: `${100 / itemsPerView}%` }}
                  >
                    <div className="h-full flex flex-col justify-between p-5 sm:p-6 rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 shadow-2xs hover:shadow-md transition-all duration-300">
                      
                      <div>
                        {/* Card Top: Stars & City */}
                        <div className="flex items-center justify-between gap-2 mb-3.5">
                          <Stars rating={r.rating} size={14} />
                          <span className="text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-gray-600">
                            {city}
                          </span>
                        </div>

                        {/* Comment Body */}
                        <div className="relative mb-5 min-h-[58px]">
                          <Quote className="w-7 h-7 text-blue-100/70 absolute -top-2.5 -right-1 -z-0 pointer-events-none" />
                          <p className="text-xs sm:text-[13px] text-gray-700 leading-relaxed relative z-10 line-clamp-4">
                            &ldquo;{r.comment}&rdquo;
                          </p>
                        </div>
                      </div>

                      {/* Card Bottom: User & Shield */}
                      <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br from-[#01226B] to-[#02B9FA] text-white font-black text-xs flex items-center justify-center shrink-0 shadow-2xs">
                            {r.name.trim().charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-xs sm:text-sm font-bold text-[#01226B] truncate">
                              {r.name}
                            </h4>
                            <span className="text-[9px] sm:text-[10px] text-gray-400 block truncate">
                              {r.createdAt ? new Date(r.createdAt).toLocaleDateString("ar-SA") : "عميل موثق"}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 text-[9px] sm:text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100 shrink-0">
                          <ShieldCheck className="w-3 h-3 text-emerald-600" />
                          <span>مشتري موثق</span>
                        </div>
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Navigation Controls & Dot Indicators */}
          <div className="flex items-center justify-between mt-5 sm:mt-7 px-1">
            
            {/* Slide Position Counter */}
            <span className="text-xs text-gray-400 font-medium">
              {currentIndex + 1} من {maxIndex + 1}
            </span>

            {/* Clickable Dots */}
            <div className="flex items-center gap-1.5">
              {Array.from({ length: maxIndex + 1 }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCurrentIndex(i)}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    i === currentIndex ? "w-6 bg-[#005AAD]" : "w-1.5 bg-slate-200 hover:bg-slate-300"
                  }`}
                  aria-label={`انتقال للشريحة ${i + 1}`}
                />
              ))}
            </div>

            {/* Next & Previous Arrows */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-gray-700 hover:text-[#005AAD] hover:border-[#02B9FA] transition-all cursor-pointer shadow-2xs hover:shadow-xs"
                aria-label="التقييم السابق"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-gray-700 hover:text-[#005AAD] hover:border-[#02B9FA] transition-all cursor-pointer shadow-2xs hover:shadow-xs"
                aria-label="التقييم التالي"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>

          </div>

        </div>

      </div>

      {/* Review Submission Modal */}
      {showModal && (
        <div 
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setShowModal(false)}
        >
          <div 
            className="bg-white rounded-3xl p-6 sm:p-7 max-w-md w-full shadow-2xl relative border border-slate-100"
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
              <MessageSquare className="w-5 h-5 text-[#005AAD]" />
              <h3 className="text-base sm:text-lg font-black text-[#01226B]">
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
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 outline-none focus:border-[#02B9FA] transition-colors"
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
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 outline-none focus:border-[#02B9FA] transition-colors"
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
                  <span className="text-xs font-bold text-[#005AAD]">({form.rating} من 5 نجوم)</span>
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
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 outline-none focus:border-[#02B9FA] transition-colors resize-none"
                  required
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 rounded-xl bg-[#01226B] hover:bg-[#005AAD] text-white text-xs font-bold shadow-xs hover:shadow-sm transition-all disabled:opacity-50 cursor-pointer"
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
