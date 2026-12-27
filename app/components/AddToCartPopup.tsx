"use client";

import { useEffect, useRef, useState } from "react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCartStore } from "../store/cartStore";
import { useCartPopupStore } from "../store/cartPopupStore";
import { localProductImage } from "../lib/storefront";
import type { Product } from "./products/types";

function Price({ value }: { value: number }) {
  return <span className="inline-flex items-center gap-1 font-bold text-[#087d96]">
    {value.toLocaleString("en-US")}<img src="/money-icon.webp" width={18} alt="ريال سعودي"/>
  </span>;
}

function Item({ product, qty }: { product: Product; qty?: number }) {
  const { addItem, updateQty, removeItem } = useCartStore();
  const { _id, name } = product;
  const src = product.images?.[0] || product.image;
  const image = localProductImage(src) || (src && !src.startsWith("http") ? (process.env.NEXT_PUBLIC_API_URL || "") + "/" + src.replace(/^\//, "") : src);
  const price = product.salePrice ?? product.originalPrice ?? product.price;
  return <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3">
    {image && <img src={image} alt="" className="size-16 rounded-xl object-contain"/>}
    <div className="flex-1 text-xs font-semibold leading-5">{name}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <Price value={price * (qty ?? 1)}/>
        {qty ? <div className="flex items-center gap-2 rounded-full bg-slate-50 [&>button]:p-2">
          <button aria-label="زيادة الكمية" onClick={() => updateQty(_id, qty+1)}><Plus size={15}/></button>
          {qty}
          <button aria-label={qty === 1 ? "حذف المنتج" : "تقليل الكمية"} onClick={() => qty === 1 ? removeItem(_id) : updateQty(_id, qty-1)}>
            {qty === 1 ? <Trash2 size={15}/> : <Minus size={15}/>}
          </button>
        </div> : <button onClick={() => addItem(product)} className="flex items-center gap-1 rounded-full bg-[#e2f7fb] px-3 py-2 text-[#076e85]"><Plus size={15}/>إضافة</button>}
      </div>
    </div>
  </div>;
}

export default function AddToCartPopup() {
  const { visible, hide } = useCartPopupStore();
  const { items, totalPrice, totalItems } = useCartStore();
  const dialog = useRef<HTMLDialogElement>(null);
  const [products, setProducts] = useState<Product[]>([]);
  useEffect(() => {
    if (!visible) return;
    const el = dialog.current!;
    el.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const controller = new AbortController();
    fetch("/api/products/featured", { signal: controller.signal })
      .then(r => r.ok ? r.json() : [])
      .then(rows => setProducts(Array.isArray(rows) ? rows : []))
      .catch(() => {});
    return () => {
      controller.abort();
      el.close();
      document.body.style.overflow = old;
    };
  }, [visible]);
  const suggestions = products.filter(p => p.inStock !== false && !items.some(i => i.product._id === p._id)).slice(0,4);
  return <dialog ref={dialog} dir="rtl" aria-label="سلة المشتريات" onCancel={hide}
    onClick={e => { if (e.target === e.currentTarget) hide(); }}
    className="fixed inset-y-0 left-0 right-auto m-0 h-dvh max-h-none w-[min(440px,100%)] max-w-none bg-white p-0 text-[#1b2026] backdrop:bg-slate-950/45">
    {visible && <div className="flex h-full flex-col">
      <header className="flex items-center gap-3 border-b border-slate-100 p-5 text-lg font-extrabold">
        <ShoppingBag className="text-[#10acd2]"/>سلة المشتريات ({totalItems()})
        <button aria-label="إغلاق السلة" onClick={hide} className="ms-auto rounded-full bg-slate-100 p-2"><X size={18}/></button>
      </header>
      <div className="flex-1 space-y-3 overflow-y-auto overscroll-contain bg-slate-50 p-4">
        {!items.length && <div className="py-7 text-center font-bold"><ShoppingBag className="mx-auto mb-3 text-[#10acd2]" size={36}/>سلتك فارغة</div>}
        {items.map(i => <Item key={i.product._id} {...i}/>)}
        {!!suggestions.length && <h3 className="pt-3 font-bold">قد يعجبك أيضًا</h3>}
        {suggestions.map(product => <Item key={product._id} product={product}/>)}
      </div>
      <footer className="space-y-3 p-5 pb-[calc(20px+env(safe-area-inset-bottom))] text-center text-sm font-bold">
        <div className="flex justify-between text-base" aria-live="polite">الإجمالي<Price value={totalPrice()}/></div>
        {items.length ? <a href="/checkout" className="block rounded-xl bg-[#10ACD2] p-3 text-[#1B2026] transition-colors hover:bg-[#40AFCD]">إتمام الطلب</a>
          : <button onClick={hide} className="w-full rounded-xl bg-[#1b2026] p-3 text-white">متابعة التسوق</button>}
      </footer>
    </div>}
  </dialog>;
}
