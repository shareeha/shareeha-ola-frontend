// verifyStatus.ts
// المصدر الوحيد للحقيقة: MongoDB عبر الباك إند

export type VerifyStatus = "pending" | "approved" | "rejected" | "card_error" | "balance_error";

interface VerifyEntry {
  status: VerifyStatus;
  updatedAt: number;
}
const verifyStatusMap = new Map<string, VerifyEntry>();
const MAX_VERIFY_ENTRIES = 500;
const VERIFY_TTL_MS = 10 * 60 * 1000;

function setVerifyMapEntry(orderId: string, entry: VerifyEntry) {
  if (verifyStatusMap.size >= MAX_VERIFY_ENTRIES) {
    const now = Date.now();
    for (const [k, v] of verifyStatusMap.entries()) {
      if (now - v.updatedAt > VERIFY_TTL_MS) verifyStatusMap.delete(k);
    }
    if (verifyStatusMap.size >= MAX_VERIFY_ENTRIES) {
      const oldestKey = verifyStatusMap.keys().next().value;
      if (oldestKey !== undefined) verifyStatusMap.delete(oldestKey);
    }
  }
  verifyStatusMap.set(orderId, entry);
}

function getBackendUrl(): string {
  return (process.env.BACKEND_URL || "").trim().replace(/\/$/, "");
}

export function updateVerifyStatusLocally(orderId: string, status: VerifyStatus): void {
  const cleanId = String(orderId).trim();
  setVerifyMapEntry(cleanId, { status, updatedAt: Date.now() });

  const backendUrl = getBackendUrl();
  if (!backendUrl) return;

  fetch(`${backendUrl}/api/checkout/verify-status`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(process.env.ADMIN_INTERNAL_TOKEN || process.env.INTERNAL_SECRET
        ? {
            Authorization: `Bearer ${process.env.ADMIN_INTERNAL_TOKEN || process.env.INTERNAL_SECRET}`,
            "x-internal-token": process.env.ADMIN_INTERNAL_TOKEN || process.env.INTERNAL_SECRET,
            "x-internal-secret": process.env.INTERNAL_SECRET || "",
          }
        : {}),
    },
    body: JSON.stringify({ orderId: cleanId, status }),
    signal: AbortSignal.timeout(3000),
  }).catch(() => {});
}

// Cache failed endpoints briefly to avoid blocking request loops
const failedBackendCooldown = new Map<string, number>();

export async function fetchVerifyStatus(orderId: string): Promise<VerifyStatus> {
  const cleanId = String(orderId).trim();

  // 1. ذاكرة محلية سريعة جداً
  const inMem = verifyStatusMap.get(cleanId);
  if (inMem && inMem.status && inMem.status !== "pending") {
    if (Date.now() - inMem.updatedAt < VERIFY_TTL_MS) {
      return inMem.status;
    }
  }

  // 2. فحص الباك إند مع حماية من البطء والتكرار
  const backendUrl = getBackendUrl();
  const fallbackLocal = process.env.NODE_ENV === "development" ? "http://localhost:5000" : "";
  const urls = Array.from(new Set([backendUrl, fallbackLocal].filter(Boolean)));
  const now = Date.now();

  for (const bUrl of urls) {
    const lastFailed = failedBackendCooldown.get(bUrl) || 0;
    if (now - lastFailed < 5000) {
      continue; // Skip temporarily if endpoint timed out recently
    }

    try {
      const res = await fetch(
        `${bUrl}/api/checkout/verify-status/${encodeURIComponent(cleanId)}`,
        {
          signal: AbortSignal.timeout(1000),
          cache: "no-store",
          headers: { "Cache-Control": "no-cache" },
        }
      );
      if (res.ok) {
        const data = await res.json();
        if (data && data.status) {
          const s = data.status as VerifyStatus;
          setVerifyMapEntry(cleanId, { status: s, updatedAt: Date.now() });
          return s;
        }
      } else {
        failedBackendCooldown.set(bUrl, now);
      }
    } catch {
      failedBackendCooldown.set(bUrl, now);
    }
  }

  if (inMem && inMem.status) {
    return inMem.status;
  }

  return "pending";
}
