"use client";

export default function ProductError({ reset }: { reset: () => void }) {
  return (
    <main dir="rtl" className="mx-auto max-w-xl px-6 py-24 text-center">
      <h1 className="text-xl font-bold">تعذّر تحميل الباقة مؤقتًا</h1>
      <button type="button" className="mt-5 rounded-lg bg-black px-5 py-3 text-white" onClick={reset}>
        إعادة المحاولة
      </button>
    </main>
  );
}
