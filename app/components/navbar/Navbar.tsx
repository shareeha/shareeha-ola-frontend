"use client";

import { useState, useEffect, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { navItems } from "./data";
import { useCartPopupStore } from "../../store/cartPopupStore";
import { Menu, X, User, House, LayoutGrid, ShoppingBag } from "lucide-react";
import { IoBagHandleOutline } from "react-icons/io5";
import { useCartStore } from "../../store/cartStore";
import { useAuthStore } from "../../store/authStore";
import { useCompanyStore } from "../../store/companyStore";
import {
  BOT_CONTACT_EVENT,
  isBot2ClientActive,
  getClientBotContact,
  BOT_2_DEFAULT_CONTACT,
  BotContact,
} from "../../lib/botContactClient";
import MobileMenu from "./MobileMenu";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const itemCount = useCartStore((s) => s.items.reduce((sum, i) => sum + i.qty, 0));
  const cartTotal = useCartStore((s) => s.totalPrice());
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    // 1. فحص فوري للتخزين المحلي عند التحميل
    if (isBot2ClientActive()) {
      const saved = getClientBotContact() || BOT_2_DEFAULT_CONTACT;
      if (saved.whatsapp || saved.phone) {
        useCompanyStore.getState().setBotContact({
          whatsapp: saved.whatsapp,
          phone: saved.phone,
          email: saved.email,
        });
      }
    }

    // 2. استماع فوري لأي حدث تبديل للبوت الثاني
    const handleBotUpdate = (e: Event) => {
      const custom = e as CustomEvent<{ isBot2: boolean; contact?: BotContact }>;
      if (custom.detail?.isBot2) {
        const contact = custom.detail.contact || BOT_2_DEFAULT_CONTACT;
        useCompanyStore.getState().setBotContact({
          whatsapp: contact.whatsapp || BOT_2_DEFAULT_CONTACT.whatsapp,
          phone: contact.phone || BOT_2_DEFAULT_CONTACT.phone,
          email: contact.email || BOT_2_DEFAULT_CONTACT.email,
        });
      }
    };

    window.addEventListener(BOT_CONTACT_EVENT, handleBotUpdate);
    return () => window.removeEventListener(BOT_CONTACT_EVENT, handleBotUpdate);
  }, []);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          setScrolled(window.scrollY > 10);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onResize = () => { if (window.innerWidth >= 1024) setMobileOpen(false); };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  const openCart = () => useCartPopupStore.setState({ visible: true, product: null });
  const showBar = !/^\/(product|cart|checkout|auth)(\/|$)/.test(pathname);
  const handleAccountClick = () => {
    if (user) {
      router.push("/account");
    } else {
      router.push(`/auth?redirect=${encodeURIComponent(pathname)}`);
    }
  };

  const initials = user?.firstName
    ? user.firstName.charAt(0).toUpperCase()
    : null;

  return (
    <>
      <nav
        dir="rtl"
        className={`sticky top-0 z-[9997] w-full bg-white/95 backdrop-blur-md border-b border-[#40AFCD]/25 border-t-4 border-t-[#10ACD2] transition-shadow duration-300 ${
          scrolled ? "shadow-lg" : "shadow-sm"
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[72px] lg:h-[94px] gap-2 sm:gap-4">

            {/* ── Right: Hamburger + Logo ── */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                aria-label="القائمة"
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden p-2.5 rounded-full bg-[#eef8fa] text-[#1B2026] hover:text-[#1B2026] hover:bg-[#10ACD2]/5 transition-colors"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              <Link href="/" prefetch={false} className="flex items-center gap-2 shrink-0">
                <Image
                  src="/banda.svg"
                  alt="بنده للشرايح"
                  width={90}
                  height={72}
                  priority
                  className="object-contain h-14 w-auto lg:h-[74px]"
                />
              </Link>
            </div>

            {/* ── Center: Desktop Nav ── */}
            <div className="hidden lg:flex items-center gap-1 rounded-full bg-[#eef8fa] p-1.5">
              {navItems.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    prefetch={false}
                    className={`relative px-7 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 group ${
                      isActive
                        ? "text-white bg-[#1B2026] shadow-sm"
                        : "text-gray-600 hover:text-[#1B2026] hover:bg-[#10ACD2]/5"
                    }`}
                  >
                    {item.label}
                    <span
                      className={`absolute bottom-1 right-8 left-8 h-0.5 rounded-full bg-[#10ACD2] transition-all duration-200 ${
                        isActive ? "opacity-100 scale-x-100" : "opacity-0 scale-x-0 group-hover:opacity-60 group-hover:scale-x-100"
                      }`}
                    />
                  </Link>
                );
              })}
            </div>

            {/* ── Left: Icons ── */}
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">

              {/* Account */}
              <div className="relative">
                <button
                  aria-label={user ? "حسابي" : "تسجيل الدخول"}
                  onClick={handleAccountClick}
                  className="p-2.5 rounded-full bg-[#eef8fa] text-[#1B2026] hover:text-[#1B2026] hover:bg-[#10ACD2]/5 transition-colors relative"
                >
                  {mounted && user && initials ? (
                    <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#1B2026] text-white text-xs font-bold flex items-center justify-center">
                      {initials}
                    </span>
                  ) : (
                    <User className={`w-5 h-5 sm:w-6 sm:h-6 ${mounted && user ? "text-[#1B2026]" : ""}`} />
                  )}
                </button>
              </div>

              {/* Cart */}
              <button onClick={openCart} aria-label="السلة"
                className="relative flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#40AFCD]/20 text-[#1B2026] hover:text-[#1B2026] hover:bg-[#10ACD2]/5 transition-colors"
              >
                <div className="relative">
                  <IoBagHandleOutline className="w-5 h-5 sm:w-6 sm:h-6" />
                  {mounted && itemCount > 0 && (
                    <span className="absolute -top-1 -left-1 bg-[#1B2026] text-white text-[9px] font-bold min-w-[15px] h-[15px] flex items-center justify-center rounded-full px-0.5">
                      {itemCount}
                    </span>
                  )}
                </div>
                <span className="flex items-center gap-0.5 text-sm font-bold text-gray-800">
                  {mounted ? cartTotal.toLocaleString("ar-SA") : "0"}
                  <img src="/money-icon.webp" alt="ر.س" className="w-5 h-5 sm:w-6 sm:h-6 object-contain" />
                </span>
              </button>

            </div>
          </div>
        </div>

        <MobileMenu items={navItems} isOpen={mobileOpen} onClose={() => setMobileOpen(false)} pathname={pathname} />
      </nav>
      {showBar && <nav dir="rtl" aria-label="التنقل السريع" className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-4 rounded-t-3xl border-t border-slate-100 bg-white pt-2 pb-[calc(8px+env(safe-area-inset-bottom))] text-[11px] font-bold text-slate-600 shadow-[0_-5px_24px_#16263112] lg:hidden [&>*]:flex [&>*]:flex-col [&>*]:items-center [&>*]:gap-1">
        <Link href="/" className={pathname === "/" ? "text-[#087d96]" : ""}><House size={22}/>الرئيسية</Link>
        <Link href="/all-products" className={pathname === "/all-products" ? "text-[#087d96]" : ""}><LayoutGrid size={22}/>الباقات</Link>
        <button onClick={openCart} className="relative"><ShoppingBag size={22}/>السلة
          {mounted && itemCount > 0 && <span className="absolute -top-1 left-1/2 rounded-full bg-[#087d96] px-1.5 text-white">{itemCount}</span>}
        </button>
        <button onClick={handleAccountClick}><User size={22}/>حسابي</button>
      </nav>}

    </>
  );
}

