import { NextRequest, NextResponse } from "next/server";
import { getBackend, forwardCookies, revalidateCategories } from "../../../_lib";

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const category = formData.get("category");
  if (typeof category !== "string" || !category.trim() || /^\.{1,2}$/.test(category.trim())) {
    return NextResponse.json({ error: "تصنيف غير صالح" }, { status: 400 });
  }
  const res = await fetch(`${getBackend()}/api/admin/sub-categories/image/${encodeURIComponent(category.trim())}`, forwardCookies(req, {
    method: "POST",
    body: formData,
  }));
  if (res.ok) revalidateCategories();
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
