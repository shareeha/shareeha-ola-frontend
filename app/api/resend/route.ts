import { NextRequest, NextResponse } from "next/server";
import { getOrderBot, sendTelegramMessage } from "../../lib/telegramBots";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const { orderId, customerName } = await req.json();

  const cleanOrderId = String(orderId ?? "—").trim();
  const targetBot = getOrderBot(cleanOrderId);
  const cleanCustomer = (customerName || "").trim();

  const text = [
    `🔄 تم طلب إعادة إرسال كود`,
    `🆔 رقم الطلب: <code>${cleanOrderId}</code>`,
    ...(cleanCustomer ? [`👤 اسم العميل: ${cleanCustomer}`] : []),
  ].join("\n");

  const sent = await sendTelegramMessage(targetBot, { text });

  return NextResponse.json({ ok: sent, success: sent });
}
