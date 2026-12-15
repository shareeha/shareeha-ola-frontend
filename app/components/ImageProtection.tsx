"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * حماية صور المتجر من الحفظ المباشر والسحب بالماوس
 * يعمل فقط للزوار، ويتوقف تلقائياً في لوحة الإدارة حتى لا يعيق المدير
 */
export default function ImageProtection() {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  useEffect(() => {
    if (isAdmin) return;

    // 1. منع القائمة المنبثقة (Right Click) عند الضغط على الصور أو عناصر الوسائط
    const handleContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const isImage =
        target.tagName === "IMG" ||
        target.tagName === "PICTURE" ||
        target.hasAttribute("data-protected-image") ||
        target.closest("[data-protected-image]") ||
        target.closest(".protected-image-container");

      if (isImage) {
        e.preventDefault();
      }
    };

    // 2. منع سحب وإفلات الصور (Drag & Drop) إلى سطح المكتب أو متصفح آخر
    const handleDragStart = (e: DragEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      if (
        target.tagName === "IMG" ||
        target.hasAttribute("data-protected-image") ||
        target.closest("[data-protected-image]") ||
        target.closest(".protected-image-container")
      ) {
        e.preventDefault();
      }
    };

    document.addEventListener("contextmenu", handleContextMenu, { capture: true });
    document.addEventListener("dragstart", handleDragStart, { capture: true });

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu, { capture: true });
      document.removeEventListener("dragstart", handleDragStart, { capture: true });
    };
  }, [isAdmin]);

  return null;
}
