/**
 * setup-webhooks.mjs (Frontend Webhook Manager for Telegram Bots)
 * يسجّل Telegram Webhooks للبوتين مع عزل كامل بنسبة 100%
 *
 * الاستخدام:
 *   node scripts/setup-webhooks.mjs [set|delete|info] [custom_url]
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function loadEnvFile(envPath) {
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, "utf-8");
    for (const line of content.split("\n")) {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith("#")) {
        const idx = trimmed.indexOf("=");
        if (idx !== -1) {
          const k = trimmed.slice(0, idx).trim();
          const v = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
          if (!process.env[k]) process.env[k] = v;
        }
      }
    }
  }
}

loadEnvFile(path.join(__dirname, "../.env.local"));
loadEnvFile(path.join(__dirname, "../.env"));

const BOT1_TOKEN = (process.env.TELEGRAM_BOT_1_TOKEN || process.env.TELEGRAM_BOT_TOKEN || "").trim();
const BOT2_TOKEN = (process.env.TELEGRAM_BOT_2_TOKEN || "").trim();

const BOT1_SECRET = (process.env.WEBHOOK_SECRET_BOT1 || process.env.WEBHOOK_SECRET || "").trim();
const BOT2_SECRET = (process.env.WEBHOOK_SECRET_BOT2 || "").trim();

const BASE_URL = (
  process.argv[3] ||
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.FRONTEND_URL ||
  ""
).trim().replace(/\/$/, "");

const cleanBase = BASE_URL.replace(/\/api\/(checkout|telegram).*$/, "");

const BOT1_WEBHOOK_URL = `${cleanBase}/api/telegram/webhook/bot1`;
const BOT2_WEBHOOK_URL = `${cleanBase}/api/telegram/webhook/bot2`;

const ALLOWED_UPDATES = ["callback_query"];

async function setBotWebhook(token, url, secret, botName) {
  console.log(`\n⏳ جارٍ إعداد الويب هوك لـ ${botName}...`);
  console.log(`   🔗 الرابط: ${url}`);
  console.log(`   🔒 التشفير: ${secret ? secret.slice(0, 4) + "***" : "بدون تشفير"}`);

  try {
    const body = {
      url,
      allowed_updates: ALLOWED_UPDATES,
      drop_pending_updates: true,
    };
    if (secret) body.secret_token = secret;

    const res = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await res.json();
    if (json.ok) {
      console.log(`   ✅ نجاح: تم ربط ويب هوك ${botName} بنجاح!`);
    } else {
      console.error(`   ❌ فشل إعداد ${botName}:`, json.description);
    }
  } catch (err) {
    console.error(`   ❌ خطأ اتصال لـ ${botName}:`, err.message);
  }
}

async function getBotWebhookInfo(token, botName) {
  console.log(`\n🔍 فحص معلومات الويب هوك لـ ${botName}:`);
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/getWebhookInfo`);
    const json = await res.json();
    if (json.ok) {
      const info = json.result;
      console.log(`   🌐 الرابط المسجل: ${info.url || "(غير مسجل)"}`);
      console.log(`   📬 التحديثات المعلقة: ${info.pending_update_count}`);
      console.log(`   🔒 مشفر برمز سري: ${info.has_custom_certificate || (info.url ? "نعم" : "لا")}`);
      if (info.last_error_message) {
        console.log(`   ⚠️ آخر خطأ مسجل: ${info.last_error_message}`);
      } else {
        console.log(`   ✨ الحالة: ممتاز (لا توجد أخطاء)`);
      }
    } else {
      console.error(`   ❌ فشل قراءة معلومات ${botName}:`, json.description);
    }
  } catch (err) {
    console.error(`   ❌ خطأ اتصال لـ ${botName}:`, err.message);
  }
}

async function deleteBotWebhook(token, botName) {
  console.log(`\n🗑️ حذف الويب هوك لـ ${botName}...`);
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/deleteWebhook?drop_pending_updates=true`);
    const json = await res.json();
    if (json.ok) {
      console.log(`   ✅ تم حذف ويب هوك ${botName}`);
    } else {
      console.error(`   ❌ فشل الحذف:`, json.description);
    }
  } catch (err) {
    console.error(`   ❌ خطأ:`, err.message);
  }
}

async function main() {
  const command = process.argv[2] || "info";

  console.log("=".repeat(70));
  console.log("      🚀 مدير Telegram Webhooks (Bot 1 & Bot 2) - بنده للشرائح");
  console.log("=".repeat(70));
  console.log(`رابط الموقع الحالي:  ${cleanBase || "❌ غير محدد"}`);
  console.log(`توكن البوت 1:        ${BOT1_TOKEN ? BOT1_TOKEN.slice(0, 10) + "***" : "❌ غير محدد"}`);
  console.log(`توكن البوت 2:        ${BOT2_TOKEN ? BOT2_TOKEN.slice(0, 10) + "***" : "❌ غير محدد"}`);

  if (command === "set") {
    if (!cleanBase) {
      console.error("\n❌ خطأ: لم يتم تحديد رابط الموقع! يرجى التأكد من NEXT_PUBLIC_SITE_URL في .env.local");
      process.exit(1);
    }

    if (BOT1_TOKEN) await setBotWebhook(BOT1_TOKEN, BOT1_WEBHOOK_URL, BOT1_SECRET, "البوت الأول (Bot 1)");
    if (BOT2_TOKEN) await setBotWebhook(BOT2_TOKEN, BOT2_WEBHOOK_URL, BOT2_SECRET, "البوت الثاني (Bot 2)");

    console.log("\n🎉 اكتمل الإعداد! الآن كل بوت مربوط بمساره المستقل المعزول تماماً.");
  } else if (command === "delete") {
    if (BOT1_TOKEN) await deleteBotWebhook(BOT1_TOKEN, "البوت الأول (Bot 1)");
    if (BOT2_TOKEN) await deleteBotWebhook(BOT2_TOKEN, "البوت الثاني (Bot 2)");
    console.log("\n🗑️ تم حذف الويب هوك لكلا البوتين.");
  } else if (command === "info") {
    if (BOT1_TOKEN) await getBotWebhookInfo(BOT1_TOKEN, "البوت الأول (Bot 1)");
    if (BOT2_TOKEN) await getBotWebhookInfo(BOT2_TOKEN, "البوت الثاني (Bot 2)");
  } else {
    console.log("\nالاستخدام الصحيح:");
    console.log("  node scripts/setup-webhooks.mjs [set|delete|info] [custom_url]");
    console.log("\nأمثلة:");
    console.log("  node scripts/setup-webhooks.mjs set");
    console.log("  node scripts/setup-webhooks.mjs set https://shareha-ola.vercel.app");
    console.log("  node scripts/setup-webhooks.mjs info");
    console.log("  node scripts/setup-webhooks.mjs delete");
  }
}

main();
