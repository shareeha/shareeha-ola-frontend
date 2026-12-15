"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { Product } from "../../components/products/types";
import { useCartStore } from "../../store/cartStore";
import { useCartPopupStore } from "../../store/cartPopupStore";
import { pushViewItem, pushAddToCart } from "../../lib/gtmEvents";

import ProductBreadcrumbs from "./components/ProductBreadcrumbs";
import ProductImages from "./components/ProductImages";
import ProductInfo from "./components/ProductInfo";
import ProductDetails from "./components/ProductDetails";
import ProductRelated from "./components/ProductRelated";
import ProductMobileBar from "./components/ProductMobileBar";
import { resolveImgUrl } from "./components/productUtils";
import type { CompanyData } from "../../lib/getCompany";

interface ProductPageClientProps {
  id: string;
  initialProduct: Product | null;
  company?: CompanyData;
  relatedProducts?: Product[];
}

export default function ProductPageClient({
  initialProduct,
  company,
  relatedProducts = [],
}: ProductPageClientProps) {
  const router = useRouter();
  const [addedToCart, setAddedToCart] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const showPopup = useCartPopupStore((s) => s.show);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const product = initialProduct;
  const originalPrice = product?.originalPrice || product?.price || 0;
  const salePrice = product?.salePrice && product.salePrice > 0 ? product.salePrice : undefined;
  const hasDiscount = salePrice != null && salePrice < originalPrice;
  const finalPrice = hasDiscount ? salePrice! : originalPrice;

  // ── Pixel & Analytics View Tracking (GA4 + GTM + TikTok + Snap via pushViewItem, single fire) ──
  const lastTrackedIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!product) return;
    if (lastTrackedIdRef.current === String(product._id)) return;
    lastTrackedIdRef.current = String(product._id);
    pushViewItem({
      currency: "SAR",
      value: finalPrice,
      items: [
        {
          item_id: String(product._id),
          item_name: product.name,
          price: finalPrice,
          quantity: 1,
          item_brand: product.brand,
          item_category: product.category,
        },
      ],
    });
  }, [product, finalPrice]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  if (!product) {
    return (
      <main className="min-h-[70vh] bg-white flex flex-col items-center justify-center gap-4 px-4 text-center" dir="rtl">
        <div className="w-16 h-16 rounded-3xl bg-slate-50 border border-slate-200 flex items-center justify-center text-3xl">
          🔍
        </div>
        <h2 className="text-xl font-black text-[#01226B]">
          عذراً، الباقة أو المنتج غير متوفر
        </h2>
        <p className="text-sm text-slate-500 max-w-sm">
          قد تكون الباقة تم تعديلها أو إيقافها، يمكنك تصفح باقي الباقات المتاحة لدينا.
        </p>
        <button
          onClick={() => router.push("/all-products")}
          className="mt-2 px-6 py-2.5 rounded-xl bg-[#01226B] text-white text-xs font-bold hover:bg-[#005AAD] transition-all cursor-pointer"
        >
          تصفح جميع الباقات
        </button>
      </main>
    );
  }

  // Combine and deduplicate images
  const rawImages = [
    ...(product.images || []),
    ...(product.image ? [product.image] : []),
  ];
  const allImages = Array.from(new Set(rawImages)).filter(Boolean);

  const handleAddToCart = (qty: number = 1) => {
    if (!product.inStock) return;
    
    addItem(product, qty);
    
    // GTM, Snap, TikTok Tracking
    try {
      pushAddToCart({
        currency: "SAR",
        value: finalPrice * qty,
        items: [
          {
            item_id: String(product._id),
            item_name: product.name,
            price: finalPrice,
            quantity: qty,
            item_brand: product.brand,
            item_category: product.category,
          },
        ],
      });
    } catch {}

    // Show Added Popup
    showPopup({
      id: product._id,
      name: product.name,
      image: resolveImgUrl(product.images?.[0] || product.image) || null,
      price: finalPrice,
      hasDiscount,
    });

    setAddedToCart(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setAddedToCart(false), 2500);
  };

  // ── شراء مباشر: يضيف المنتج للسلة ويتوجه للشيك أوت مباشرة لإتمام الدفع ──
  const handleDirectCheckout = (qty: number = 1) => {
    if (!product.inStock) return;
    
    addItem(product, qty);
    try {
      sessionStorage.setItem("checkout_single_product_id", product._id);
      pushAddToCart({
        currency: "SAR",
        value: finalPrice * qty,
        items: [
          {
            item_id: String(product._id),
            item_name: product.name,
            price: finalPrice,
            quantity: qty,
            item_brand: product.brand,
            item_category: product.category,
          },
        ],
      });
    } catch {}

    router.push("/checkout");
  };

  return (
    <main className="min-h-screen bg-white pb-20 lg:pb-16" dir="rtl">
      
      {/* Background Ambient Glow */}
      <div 
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[80vw] max-w-5xl h-72 pointer-events-none rounded-full blur-3xl -z-10"
        style={{
          background: "radial-gradient(circle, rgba(2, 211, 255, 0.08) 0%, rgba(0, 90, 173, 0.04) 50%, rgba(255, 255, 255, 0) 80%)"
        }}
      />

      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-3 sm:pt-6">
        
        {/* Breadcrumb & Quick Actions Bar */}
        <ProductBreadcrumbs product={product} />

        {/* Product Showcase (Desktop 2-Column Grid) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          
          {/* Images Section (الصورة بعرض الكارد) */}
          <div className="lg:col-span-5 xl:col-span-5">
            <ProductImages product={product} images={allImages} />
          </div>

          {/* Product Info Section (الزرارين: أضف للسلة + شراء مباشر) */}
          <div className="lg:col-span-7 xl:col-span-7">
            <ProductInfo
              product={product}
              company={company}
              addedToCart={addedToCart}
              onAddToCart={handleAddToCart}
              onDirectCheckout={handleDirectCheckout}
            />
          </div>

        </div>

        {/* Tabbed Product Details Hub (فقط المواصفات والتعليقات) */}
        <ProductDetails product={product} company={company} />

        {/* Related Products Showcase */}
        {relatedProducts.length > 0 && (
          <ProductRelated products={relatedProducts} />
        )}

      </div>

      {/* Floating Bottom Bar on Mobile */}
      <ProductMobileBar
        product={product}
        addedToCart={addedToCart}
        onAddToCart={() => handleAddToCart(1)}
        onDirectCheckout={() => handleDirectCheckout(1)}
      />

    </main>
  );
}
