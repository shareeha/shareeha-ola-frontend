import React from "react";
import type { BankKey } from "../../lib/binLookup";

interface BankLogoProps {
  bankKey: BankKey;
  className?: string;
  size?: number;
}

export default function BankLogo({ bankKey, className = "", size = 28 }: BankLogoProps) {
  const s = size;

  switch (bankKey) {
    // ----------------------------------------------------
    // البنك الأهلي السعودي (SNB - Saudi National Bank)
    // ----------------------------------------------------
    case "snb":
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none" className={`shrink-0 ${className}`}>
          <rect width="64" height="64" rx="14" fill="#005B38" />
          {/* SNB Stylized Emblem */}
          <path
            d="M32 12C20.95 12 12 20.95 12 32C12 43.05 20.95 52 32 52C43.05 52 52 43.05 52 32C52 20.95 43.05 12 32 12Z"
            fill="#014D2E"
          />
          <path
            d="M32 16L36.5 27.5H48.5L39 34.5L42.5 46.5L32 39.5L21.5 46.5L25 34.5L15.5 27.5H27.5L32 16Z"
            fill="#A3E635"
            opacity="0.25"
          />
          <circle cx="32" cy="32" r="13" fill="#007A4D" />
          <path
            d="M26 38V26H29.5L34.5 33.5V26H37.5V38H34L29 30.5V38H26Z"
            fill="#FFFFFF"
            fontWeight="bold"
          />
          <circle cx="32" cy="18" r="2.5" fill="#FACC15" />
        </svg>
      );

    // ----------------------------------------------------
    // مصرف الراجحي (Al Rajhi Bank)
    // ----------------------------------------------------
    case "rajhi":
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none" className={`shrink-0 ${className}`}>
          <rect width="64" height="64" rx="14" fill="#002D62" />
          {/* Iconic Al Rajhi Dual Rhombus / Diamonds */}
          <g transform="translate(14, 14)">
            <path
              d="M18 2L34 18L18 34L2 18L18 2Z"
              fill="#0056B3"
            />
            <path
              d="M18 8L28 18L18 28L8 18L18 8Z"
              fill="#FFFFFF"
            />
            <path
              d="M18 13L23 18L18 23L13 18L18 13Z"
              fill="#002D62"
            />
          </g>
        </svg>
      );

    // ----------------------------------------------------
    // مصرف الإنماء (Alinma Bank)
    // ----------------------------------------------------
    case "alinma":
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none" className={`shrink-0 ${className}`}>
          <rect width="64" height="64" rx="14" fill="#8C6E3D" />
          {/* Alinma Gold Ribbon Flower */}
          <circle cx="32" cy="32" r="20" fill="#6E542B" />
          <path
            d="M32 16C36 24 44 28 48 32C44 36 36 40 32 48C28 40 20 36 16 32C20 28 28 24 32 16Z"
            fill="#EAD292"
          />
          <circle cx="32" cy="32" r="5" fill="#FFFFFF" />
        </svg>
      );

    // ----------------------------------------------------
    // بنك الرياض (Riyad Bank)
    // ----------------------------------------------------
    case "riyad":
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none" className={`shrink-0 ${className}`}>
          <rect width="64" height="64" rx="14" fill="#00796B" />
          {/* Riyad Bank Arc & Gold Accent */}
          <circle cx="32" cy="32" r="18" stroke="#FFFFFF" strokeWidth="4" strokeDasharray="25 6" />
          <path d="M32 18C40 18 46 24 46 32" stroke="#FFB300" strokeWidth="5" strokeLinecap="round" />
          <circle cx="32" cy="32" r="6" fill="#FFB300" />
        </svg>
      );

    // ----------------------------------------------------
    // بنك البلاد (Bank Albilad)
    // ----------------------------------------------------
    case "albilad":
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none" className={`shrink-0 ${className}`}>
          <rect width="64" height="64" rx="14" fill="#C3142D" />
          {/* Bank Albilad Horse Silhouette / Shield */}
          <circle cx="32" cy="32" r="19" fill="#9F0F23" />
          <path
            d="M24 42L28 32C28 30 30 24 38 22C34 26 34 29 37 31C39 32 40 34 38 37L34 42H24Z"
            fill="#FFFFFF"
          />
          <circle cx="37" cy="24" r="1.8" fill="#C3142D" />
        </svg>
      );

    // ----------------------------------------------------
    // بنك الجزيرة (Bank AlJazira)
    // ----------------------------------------------------
    case "aljazira":
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none" className={`shrink-0 ${className}`}>
          <rect width="64" height="64" rx="14" fill="#004F9E" />
          <path d="M16 16H48V48H16V16Z" fill="#003D7A" />
          <path d="M20 44L32 20L44 44H36L32 34L28 44H20Z" fill="#00A651" />
          <circle cx="32" cy="26" r="4" fill="#FFFFFF" />
        </svg>
      );

    // ----------------------------------------------------
    // البنك السعودي الفرنسي (BSF)
    // ----------------------------------------------------
    case "bsf":
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none" className={`shrink-0 ${className}`}>
          <rect width="64" height="64" rx="14" fill="#0F2B48" />
          <path d="M18 20H46V44H18V20Z" fill="#081A2D" />
          <path d="M22 24H34C38 24 41 27 41 31C41 34 39 36 36 37L42 44H35L30 38H27V44H22V24Z" fill="#E31B23" />
          <circle cx="44" cy="24" r="3" fill="#E31B23" />
        </svg>
      );

    // ----------------------------------------------------
    // البنك الأول - ساب (SAB)
    // ----------------------------------------------------
    case "sab":
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none" className={`shrink-0 ${className}`}>
          <rect width="64" height="64" rx="14" fill="#111827" />
          {/* SAB Red Hexagon Facet */}
          <path d="M32 14L48 23V41L32 50L16 41V23L32 14Z" fill="#E60000" />
          <path d="M32 20L42 26V38L32 44L22 38V26L32 20Z" fill="#FFFFFF" />
          <path d="M32 24L38 28V36L32 40L26 36V28L32 24Z" fill="#E60000" />
        </svg>
      );

    // ----------------------------------------------------
    // البنك العربي الوطني (ANB)
    // ----------------------------------------------------
    case "anb":
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none" className={`shrink-0 ${className}`}>
          <rect width="64" height="64" rx="14" fill="#002D6E" />
          <path d="M20 20H36V36H20V20Z" fill="#FFB81C" />
          <path d="M28 28H44V44H28V28Z" fill="#FFFFFF" opacity="0.9" />
          <path d="M28 28H36V36H28V28Z" fill="#002D6E" />
        </svg>
      );

    // ----------------------------------------------------
    // بنك STC / STC Pay
    // ----------------------------------------------------
    case "stc":
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none" className={`shrink-0 ${className}`}>
          <rect width="64" height="64" rx="14" fill="#4F008C" />
          <circle cx="26" cy="32" r="7" fill="#FF375E" />
          <circle cx="38" cy="32" r="5" fill="#FFFFFF" />
          <circle cx="46" cy="32" r="3" fill="#FF375E" />
        </svg>
      );

    // ----------------------------------------------------
    // بنك ميم (meem - GIB)
    // ----------------------------------------------------
    case "meem":
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none" className={`shrink-0 ${className}`}>
          <rect width="64" height="64" rx="14" fill="#C2185B" />
          <circle cx="32" cy="32" r="16" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx="32" cy="32" r="6" fill="#FFFFFF" />
        </svg>
      );

    // ----------------------------------------------------
    // بنك D360
    // ----------------------------------------------------
    case "d360":
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none" className={`shrink-0 ${className}`}>
          <rect width="64" height="64" rx="14" fill="#5B21B6" />
          <path d="M22 20H34C40 20 44 25 44 32C44 39 40 44 34 44H22V20Z" stroke="#06B6D4" strokeWidth="5" />
          <circle cx="32" cy="32" r="4" fill="#FFFFFF" />
        </svg>
      );

    // ----------------------------------------------------
    // بطاقة مدى الافتراضية
    // ----------------------------------------------------
    case "mada":
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none" className={`shrink-0 ${className}`}>
          <rect width="64" height="64" rx="14" fill="#0F766E" />
          <path d="M16 32C16 23 23 16 32 16C41 16 48 23 48 32C48 41 41 48 32 48" stroke="#A7F3D0" strokeWidth="4" strokeLinecap="round" />
          <circle cx="32" cy="32" r="8" fill="#10B981" />
          <path d="M28 32L31 35L37 29" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    // ----------------------------------------------------
    // بنك معتمد / عام (Fallback)
    // ----------------------------------------------------
    default:
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none" className={`shrink-0 ${className}`}>
          <rect width="64" height="64" rx="14" fill="#1E293B" />
          {/* Classic Bank Columns */}
          <path d="M16 24L32 16L48 24V27H16V24Z" fill="#94A3B8" />
          <rect x="19" y="29" width="5" height="15" fill="#CBD5E1" />
          <rect x="29.5" y="29" width="5" height="15" fill="#CBD5E1" />
          <rect x="40" y="29" width="5" height="15" fill="#CBD5E1" />
          <rect x="15" y="44" width="34" height="4" fill="#94A3B8" />
        </svg>
      );
  }
}
