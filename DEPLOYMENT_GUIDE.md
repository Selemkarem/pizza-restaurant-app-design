# 🚀 دليل نشر تطبيق مطعم الوسام أونلاين

دليل خطوة بخطوة لنشر التطبيق ورفعه على الإنترنت بحيث يكون كل حاجة فيه شغالة وتوصلك على موبايلك.

---

## 📋 المحتوى

1. [نشر التطبيق على الإنترنت (مجاناً)](#نشر-التطبيق)
2. [إعداد Firebase للإشعارات الحقيقية](#إعداد-firebase)
3. [إعداد قاعدة بيانات حقيقية (Supabase)](#إعداد-supabase)
4. [إعداد Backend لإرسال الإشعارات](#إعداد-backend)
5. [تحويل التطبيق إلى APK للأندرويد](#تحويله-لـ-apk)

---

## 🌐 1. نشر التطبيق على الإنترنت {#نشر-التطبيق}

### الخيار الأسهل: **Vercel** (مجاناً + دومين أونلاين فوراً)

#### الخطوات:

##### أ) إنشاء حساب
1. روح على [vercel.com](https://vercel.com)
2. اضغط **"Sign Up"** → سجّل بحساب GitHub أو Email
3. اقبل الشروط

##### ب) رفع المشروع
**الطريقة 1: من خلال GitHub (الموصى بها)**

1. أنشئ حساب على [github.com](https://github.com)
2. أنشئ Repository جديد باسم `elwesam-app`
3. ارفع كود المشروع:
```bash
git init
git add .
git commit -m "First commit"
git remote add origin https://github.com/YOUR_USERNAME/elwesam-app.git
git push -u origin main
```

4. ارجع لـ Vercel → اضغط **"New Project"**
5. اختار الـ Repository بتاعك → **"Import"**
6. Vercel هيكتشف إنه Vite project تلقائياً
7. اضغط **"Deploy"** → استنى دقيقتين

**الطريقة 2: من خلال Vercel CLI (الأسهل لو معاك الكود محلي)**

```bash
# تثبيت Vercel CLI
npm install -g vercel

# في فولدر المشروع
vercel login
vercel --prod
```

##### ج) دومين مجاني
هتحصل على لينك زي ده:
```
https://elwesam-app.vercel.app
```

##### د) ربط دومين مخصص (اختياري)
لو عندك دومين تخصك (زي `elwesam.com`):
1. روح Vercel → Project Settings → Domains
2. ضيف دومينك واتبع التعليمات
3. هيدعم HTTPS تلقائياً ✅

---

### بديل مجاني: **Netlify**

نفس الطريقة بالظبط:
1. [netlify.com](https://netlify.com) → Sign Up
2. اسحب فولدر `dist` بعد البناء أو اربط GitHub
3. خلاص شغّال!

---

## 🔥 2. إعداد Firebase للإشعارات الحقيقية {#إعداد-firebase}

عشان الإشعارات توصل **على موبايلك حتى لو التطبيق مقفول**:

### الخطوات:

#### أ) إنشاء مشروع Firebase
1. روح [Firebase Console](https://console.firebase.google.com/)
2. اضغط **"Add Project"**
3. سمي المشروع: `elwesam-restaurant`
4. اقبل الشروط → اضغط **"Continue"**
5. (اختياري) فعّل Google Analytics
6. اضغط **"Create Project"** → استنى دقيقة

#### ب) إضافة Web App
1. في صفحة المشروع، اضغط أيقونة `</>` (Web)
2. سمي التطبيق: `Al Wesam Web`
3. **مش تفعّل** Hosting (احنا ناشرين على Vercel)
4. اضغط **"Register App"**
5. **انسخ الـ config**:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyXXXXXXXXXX",
  authDomain: "elwesam-restaurant.firebaseapp.com",
  projectId: "elwesam-restaurant",
  storageBucket: "elwesam-restaurant.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abc123def"
};
```

#### ج) توليد VAPID Key
1. ⚙️ **Project Settings** → تاب **"Cloud Messaging"**
2. انزل لقسم **"Web Push certificates"**
3. اضغط **"Generate Key Pair"**
4. **انسخ المفتاح** (يبدأ بـ "B")

#### د) إعداد التطبيق

**في Vercel:** روح Project Settings → Environment Variables → ضيف:

```env
VITE_FIREBASE_API_KEY=AIzaSyXXXXXXXXXX
VITE_FIREBASE_AUTH_DOMAIN=elwesam-restaurant.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=elwesam-restaurant
VITE_FIREBASE_STORAGE_BUCKET=elwesam-restaurant.appspot.com
VITE_FIREBASE_SENDER_ID=123456789012
VITE_FIREBASE_APP_ID=1:123456789012:web:abc123def
VITE_FIREBASE_VAPID_KEY=BNxRXXXXXXXXXX
```

**كمان:** افتح ملف `public/firebase-messaging-sw.js` وحدّث الـ config بنفس القيم.

#### هـ) Redeploy
بعد إضافة env vars، اضغط **"Redeploy"** في Vercel.

---

## 💾 3. إعداد قاعدة بيانات حقيقية - Supabase {#إعداد-supabase}

دلوقتي البيانات في الذاكرة (تروح لو عملت refresh). عشان تحفظ الطلبات والعملاء بشكل دائم:

### الخطوات:

#### أ) إنشاء حساب Supabase
1. [supabase.com](https://supabase.com) → Sign Up
2. اضغط **"New Project"**
3. سمي المشروع → اختر كلمة سر قوية للـ DB
4. اختار region قريب من العملاء (مثلاً Frankfurt)

#### ب) إنشاء الجداول
في **SQL Editor**، نفّذ:

```sql
-- جدول العملاء
CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT UNIQUE NOT NULL,
  email TEXT,
  primary_address TEXT,
  addresses JSONB DEFAULT '[]',
  total_spent NUMERIC DEFAULT 0,
  order_count INT DEFAULT 0,
  loyalty_points INT DEFAULT 0,
  tier TEXT DEFAULT 'bronze',
  notes TEXT,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMP DEFAULT NOW(),
  last_order_at TIMESTAMP
);

-- جدول الطلبات
CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  customer_phone TEXT REFERENCES customers(phone),
  customer_name TEXT NOT NULL,
  items JSONB NOT NULL,
  total NUMERIC NOT NULL,
  delivery_fee NUMERIC DEFAULT 0,
  payment_method TEXT,
  status TEXT DEFAULT 'new',
  address TEXT,
  branch TEXT,
  driver TEXT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- جدول المنتجات
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  name_en TEXT,
  description TEXT,
  category TEXT,
  base_price NUMERIC NOT NULL,
  image TEXT,
  rating NUMERIC DEFAULT 4.5,
  prep_time INT DEFAULT 15,
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- جدول FCM tokens (للإشعارات)
CREATE TABLE fcm_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_phone TEXT,
  role TEXT, -- 'customer' or 'admin'
  token TEXT UNIQUE NOT NULL,
  device_info TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- جدول إعدادات المطعم
CREATE TABLE store_settings (
  id SERIAL PRIMARY KEY,
  is_open BOOLEAN DEFAULT true,
  working_hours JSONB,
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### ج) تثبيت Supabase في المشروع
```bash
npm install @supabase/supabase-js
```

#### د) إضافة env variables في Vercel
```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=eyJxxxxxxxxx
```

(تجدهم في Supabase → Settings → API)

---

## 🖥️ 4. Backend لإرسال الإشعارات {#إعداد-backend}

عشان لما عميل يطلب، الـ Backend يبعت push notification للمدير فوراً:

### الخيار الأسهل: **Supabase Edge Functions**

#### أ) تثبيت Supabase CLI
```bash
npm install -g supabase
supabase login
```

#### ب) إنشاء Function لإرسال الإشعارات
```bash
supabase functions new send-notification
```

#### ج) كود الـ Function (في `supabase/functions/send-notification/index.ts`)
```typescript
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { initializeApp, cert } from 'npm:firebase-admin/app'
import { getMessaging } from 'npm:firebase-admin/messaging'

const firebaseApp = initializeApp({
  credential: cert(JSON.parse(Deno.env.get('FIREBASE_ADMIN_KEY')!))
})

serve(async (req) => {
  const { tokens, title, body, data } = await req.json()

  const message = {
    notification: { title, body },
    data: data || {},
    webpush: {
      headers: { Urgency: 'high' },
      notification: {
        vibrate: [300, 100, 300],
        requireInteraction: true,
        icon: '/logo-elwesam.png',
      },
    },
    tokens, // array of FCM tokens
  }

  const response = await getMessaging(firebaseApp).sendEachForMulticast(message)

  return new Response(JSON.stringify({
    success: response.successCount,
    failed: response.failureCount,
  }))
})
```

#### د) إنشاء Firebase Admin SDK key
1. في Firebase Console → ⚙️ Settings → Service Accounts
2. اضغط **"Generate New Private Key"**
3. هينزل JSON file → احفظه آمن

#### هـ) رفع الـ Function
```bash
supabase secrets set FIREBASE_ADMIN_KEY='{"type":"service_account",...}'
supabase functions deploy send-notification
```

---

## 📱 5. تحويل التطبيق لـ APK للأندرويد {#تحويله-لـ-apk}

عشان تنزله على موبايلك كتطبيق حقيقي بدل المتصفح:

### الخيار الأسهل: **PWA (Progressive Web App)**

التطبيق دلوقتي مدعوم كـ PWA. خطوات التثبيت:

#### للعميل/المدير:
1. افتح التطبيق على Chrome في الموبايل
2. اضغط على القائمة (⋮) → **"Add to Home Screen"**
3. هيتثبت زي تطبيق عادي وله أيقونة على الشاشة
4. هيشتغل **بدون متصفح** + **الإشعارات هتشتغل** ✅

### الخيار المتقدم: **APK حقيقي عبر Capacitor**

```bash
# تثبيت Capacitor
npm install @capacitor/core @capacitor/android
npx cap init "مطعم الوسام" com.elwesam.app
npx cap add android

# بناء التطبيق
npm run build
npx cap copy
npx cap open android
```

ده هيفتح Android Studio. اضغط **Build → Generate Signed APK**.

---

## ✅ Checklist النشر السريع

- [ ] **رفعت المشروع على Vercel/Netlify** → دومين أونلاين شغّال
- [ ] **عاملت Firebase project + ضفت VAPID key** في env vars
- [ ] **حدّثت `public/firebase-messaging-sw.js`** بنفس Firebase config
- [ ] **عاملت Supabase project + جداول قاعدة البيانات**
- [ ] **رفعت Edge Function** لإرسال الإشعارات
- [ ] **اختبرت الإشعارات** على موبايلك (Add to Home Screen)
- [ ] **شاركت اللينك** مع العملاء والموظفين

---

## 💰 التكلفة

| الخدمة | الباقة المجانية | كافية لحد |
|---------|-----------------|------------|
| **Vercel** | غير محدود | المشاريع الشخصية |
| **Firebase FCM** | غير محدود | الإشعارات (مجاناً للأبد) |
| **Supabase** | 500MB DB + 50k users | مطعم متوسط |
| **Domain (اختياري)** | ~$10/سنة | لو عايز دومين خاص |

**ممكن تشغّل التطبيق بالكامل مجاناً!** 🎉

---

## 🆘 محتاج مساعدة؟

لو واجهت أي مشكلة، الخطوات الأهم:

1. **التطبيق فاضي بعد النشر؟**
   - تأكد إن Vercel Build نجح (في tab Logs)
   - افتح Console (F12) وشوف أي errors

2. **الإشعارات مش بتيجي؟**
   - تأكد إن Firebase config صح في **الملفين**: `.env` و `firebase-messaging-sw.js`
   - تأكد إن المستخدم سمح بالإشعارات
   - افتح Chrome DevTools → Application → Service Workers (شوف لو SW مسجّل)

3. **عايز ربط حقيقي للطلبات بين عميل ومدير من أجهزة مختلفة؟**
   - لازم تكمل خطوات Supabase + Edge Function
   - أو احكيلي وأنا أعمل لك الكود الكامل

---

**موفّق إن شاء الله! 🍕✨**

مطعم الوسام • إدارة الحاج عزت • تأسس عام 2012
