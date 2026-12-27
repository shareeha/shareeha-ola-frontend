import OrderAndSupportSection from "../components/OrderAndSupportSection";

export const metadata = { title: "تتبّع الطلب" };

export default function TrackOrderPage() {
  return (
    <main dir="rtl" className="min-h-[70svh] bg-gradient-to-b from-[#e5f8fc] to-white px-3 py-10 sm:py-16">
      <div className="mx-auto max-w-xl">
        <OrderAndSupportSection standalone />
      </div>
    </main>
  );
}
