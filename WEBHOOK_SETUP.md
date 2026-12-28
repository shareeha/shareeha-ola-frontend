# 🚀 دليل إعداد Telegram Webhooks

## 📋 المتطلبات الأساسية

قبل البدء، تأكد من توفر المتطلبات التالية:

1. ✅ **توكنات البوتات** (TELEGRAM_BOT_1_TOKEN & TELEGRAM_BOT_2_TOKEN)
2. ✅ **معرفات المحادثات** (TELEGRAM_BOT_1_CHAT_ID & TELEGRAM_BOT_2_CHAT_ID)
3. ✅ **رابط الموقع** (NEXT_PUBLIC_SITE_URL)
4. ✅ **مفاتيح التشفير** (WEBHOOK_SECRET_BOT1 & WEBHOOK_SECRET_BOT2)

---

## 🔧 خطوات الإعداد

### 1️⃣ تحديث ملف `.env.local`

تأكد من وجود هذه المتغيرات في ملف `.env.local`:

```env
# Backend URL
BACKEND_URL="https://shareha-ola-backend-rust.vercel.app"
NEXT_PUBLIC_API_URL="https://shareha-ola-backend-rust.vercel.app"

# Site URL
NEXT_PUBLIC_SITE_URL="https://alshariihaaloula.com"

# Telegram Bot 1 (Primary)
TELEGRAM_BOT_1_TOKEN="8954892337:AAFoSSi_R-1JlWpdqrs4BAAiR5OHr6_rzkQ"
TELEGRAM_BOT_1_CHAT_ID="7908355459"
WEBHOOK_SECRET_BOT1="webhook_bot1_secure_2025_xK9pL3"

# Telegram Bot 2 (Secondary)
TELEGRAM_BOT_2_TOKEN="9025173915:AAEzVBLD0_hdU08SpRbI3llYo2D_2eFJA0s"
TELEGRAM_BOT_2_CHAT_ID="967729669"
WEBHOOK_SECRET_BOT2="webhook_bot2_secure_2025_mQwR7v"

# Internal Security
INTERNAL_SECRET="sim_internal_2025_xK9pL3mQwR7vN2tB"
ADMIN_INTERNAL_TOKEN="sim_internal_2025_xK9pL3mQwR7vN2tB"
```

---

### 2️⃣ تشغيل script إعداد الويبهوك

#### ✅ **إعداد الويبهوك (تسجيل الروابط)**

```bash
cd frontend
node scripts/setup-webhooks.mjs set
```

أو مع تحديد رابط مخصص:

```bash
node scripts/setup-webhooks.mjs set https://alshariihaaloula.com
```

#### 🔍 **عرض معلومات الويبهوك (التحقق من الحالة)**

```bash
node scripts/setup-webhooks.mjs info
```

#### 🗑️ **حذف الويبهوك**

```bash
node scripts/setup-webhooks.mjs delete
```

---

## 📡 روابط الويبهوك المسجلة

بعد تشغيل الأمر `set`، سيتم تسجيل هذه الروابط:

- **Bot 1 (Primary)**: `https://alshariihaaloula.com/api/telegram/webhook/bot1`
- **Bot 2 (Secondary)**: `https://alshariihaaloula.com/api/telegram/webhook/bot2`

---

## 🎯 آلية عمل الويبهوك

```
1️⃣ العميل يدخل OTP في صفحة verify
         ↓
2️⃣ POST /api/verify (إرسال الكود للتلجرام)
         ↓
3️⃣ رسالة تظهر في التلجرام مع 4 أزرار:
    - ✅ تأكيد الطلب
    - 💳 مشكلة بالبطاقة
    - 💰 لا يوجد رصيد
    - 📋 نسخ الكود
         ↓
4️⃣ الأدمن يضغط أي زر
         ↓
5️⃣ Telegram يرسل callback إلى:
    /api/telegram/webhook/bot1 أو bot2
         ↓
6️⃣ Webhook Handler يقوم بـ:
    ✓ تحديث حالة الطلب في DB
    ✓ حظر البطاقة (إذا ضغط مشكلة بالبطاقة)
    ✓ إرسال رسالة تأكيد للأدمن
    ✓ تحديث الأزرار في الرسالة الأصلية
         ↓
7️⃣ صفحة verify (العميل) تعمل polling
    وتظهر النتيجة:
    - ✅ approved → شاشة النجاح
    - ❌ rejected → رسالة خطأ
    - 💳 card_error → رجوع لتغيير البطاقة
    - 💰 balance_error → رسالة عدم كفاية رصيد
```

---

## 🔒 الأمان

### 🛡️ **Secret Token Verification**

كل ويبهوك محمي برمز سري يُرسل في header:

```
x-telegram-bot-api-secret-token: webhook_bot1_secure_2025_xK9pL3
```

إذا كان الرمز غير صحيح، يتم رفض الطلب بـ `401 Unauthorized`.

### 👥 **Admin Authorization**

فقط الـ Chat IDs المحددة في `.env.local` يمكنها الموافقة/الرفض:

```env
TELEGRAM_BOT_1_CHAT_ID="7908355459"
TELEGRAM_BOT_2_CHAT_ID="967729669"
```

إذا ضغط مستخدم غير مصرح، تظهر له رسالة:

```
⚠️ عذراً، هذا الإجراء مخصص للمسؤول المعتمد فقط!
```

### 🔁 **Deduplication**

لمنع الضغط المزدوج على نفس الزر، يتم حفظ `callback_query_id` لمدة 5 دقائق.

---

## 🧪 اختبار الويبهوك

### 1️⃣ **التحقق من الحالة**

```bash
curl https://alshariihaaloula.com/api/telegram/webhook/bot1
```

**الرد المتوقع:**

```json
{
  "ok": true,
  "bot": 1,
  "service": "Telegram Bot 1 Webhook"
}
```

### 2️⃣ **فحص معلومات الويبهوك من Telegram**

```bash
node scripts/setup-webhooks.mjs info
```

**الرد المتوقع:**

```
🔍 فحص معلومات الويب هوك لـ البوت الأول (Bot 1):
   🌐 الرابط المسجل: https://alshariihaaloula.com/api/telegram/webhook/bot1
   📬 التحديثات المعلقة: 0
   🔒 مشفر برمز سري: نعم
   ✨ الحالة: ممتاز (لا توجد أخطاء)
```

---

## 🐛 استكشاف الأخطاء

### ❌ **مشكلة: "Unauthorized" عند ضغط الزر**

**الحل:**
- تأكد من أن `TELEGRAM_BOT_1_CHAT_ID` يحتوي على معرف المحادثة الصحيح
- جرب `node scripts/setup-webhooks.mjs info` للتحقق

### ❌ **مشكلة: "Invalid secret token header"**

**الحل:**
- تأكد من تطابق `WEBHOOK_SECRET_BOT1` في Frontend و Backend
- أعد إعداد الويبهوك: `node scripts/setup-webhooks.mjs set`

### ❌ **مشكلة: الأزرار لا تظهر في التلجرام**

**الحل:**
- تأكد من أن `TELEGRAM_BOT_1_TOKEN` صحيح
- افتح ملف `frontend/app/api/verify/route.ts` وتأكد من وجود:
  ```typescript
  reply_markup: {
    inline_keyboard: [...]
  }
  ```

### ❌ **مشكلة: الويبهوك لا يعمل بعد Deploy**

**الحل:**
1. تأكد من أن Vercel أو الاستضافة تدعم Webhooks
2. أعد إعداد الويبهوك بعد كل deploy:
   ```bash
   node scripts/setup-webhooks.mjs set https://your-new-domain.com
   ```

---

## 📞 الدعم

إذا واجهت أي مشاكل:

1. افحص logs في Vercel/Console
2. جرب `node scripts/setup-webhooks.mjs info`
3. تأكد من جميع المتغيرات في `.env.local`

---

## ✅ الخلاصة

بعد إتمام هذه الخطوات، سيكون لديك:

✅ **ويبهوك معزول لكل بوت** (Bot 1 & Bot 2)  
✅ **أزرار تفاعلية** (تأكيد + رفض + مشكلة بطاقة + عدم كفاية رصيد)  
✅ **حظر تلقائي للبطاقات المرفوضة**  
✅ **رسائل تأكيد مفصلة للأدمن**  
✅ **أمان محكم** (Secret Tokens + Admin Authorization)  

🚀 **الآن النظام جاهز للعمل!**
