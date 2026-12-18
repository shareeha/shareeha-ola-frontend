import { NextResponse } from "next/server";
import { getBackend } from "../admin/_lib";

export async function GET() {
  const next = { revalidate: 2592000, tags: ["categories"] };
  const [settingsRes, maxRes] = await Promise.all([
    fetch(`${getBackend()}/api/admin/sub-categories/home-settings`, { next }),
    fetch(`${getBackend()}/api/admin/sub-categories/max`, { next }),
  ]);
  const settings = settingsRes.ok ? await settingsRes.json() : [];
  const maxData = maxRes.ok ? await maxRes.json() : { max: 4 };
  return NextResponse.json({ settings, max: maxData.max ?? 4 });
}
