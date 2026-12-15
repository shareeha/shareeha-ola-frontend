import { NextRequest, NextResponse } from "next/server";

const KEY = process.env.GOOGLE_MAPS_KEY ?? process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY;

export async function GET(req: NextRequest) {
  if (!KEY) return NextResponse.json({ error: "API key missing" }, { status: 500 });

  const { searchParams } = req.nextUrl;
  const type = searchParams.get("type");

  let url = "";
  // Fix 11: revalidate بدل no-store
  // autocomplete: مدن السعودية شبه ثابتة — نخزّن ساعة
  // details: بيانات مكان محدد — نخزّن يوم كامل
  let revalidateSeconds = 3600;

  if (type === "autocomplete") {
    const input = searchParams.get("input") ?? "";
    const sessiontoken = searchParams.get("sessiontoken") ?? "";
    const stParam = sessiontoken ? `&sessiontoken=${encodeURIComponent(sessiontoken)}` : "";
    url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(input)}&language=ar&components=country:sa${stParam}&key=${KEY}`;
    revalidateSeconds = sessiontoken ? 0 : 3600;
  } else if (type === "details") {
    const place_id = searchParams.get("place_id") ?? "";
    const sessiontoken = searchParams.get("sessiontoken") ?? "";
    const stParam = sessiontoken ? `&sessiontoken=${encodeURIComponent(sessiontoken)}` : "";
    url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${encodeURIComponent(place_id)}&fields=geometry,formatted_address,address_components,plus_code&language=ar${stParam}&key=${KEY}`;
    revalidateSeconds = 86400;
  } else {
    return NextResponse.json({ error: "invalid type" }, { status: 400 });
  }

  try {
    const res = await fetch(
      url,
      revalidateSeconds > 0 ? { next: { revalidate: revalidateSeconds } } : { cache: "no-store" }
    );
    const data = await res.json();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "upstream error" }, { status: 502 });
  }
}
