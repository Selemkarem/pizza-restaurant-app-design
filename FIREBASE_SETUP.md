# 🔥 إعداد Firebase Cloud Messaging لمطعم الوسام

## نظرة عامة

التطبيق يدعم نظامين للإشعارات:

| النظام | يعمل بدون إعداد | يعمل عبر الأجهزة | التطبيق مقفول |
|--------|----------------|------------------|---------------|
| 📍 **النظام المحلي (افتراضي)** | ✅ نعم | ❌ لا (نفس المتصفح فقط) | ✅ نعم |
| 🔥 **Firebase FCM (موصى به)** | ❌ يحتاج إعداد | ✅ نعم | ✅ نعم |

---

## 🚀 خطوات الإعداد السريع (10 دقائق)

### 1️⃣ إنشاء مشروع Firebase

1. اذهب إلى [Firebase Console](https://console.firebase.google.com/)
2. اضغط **"Add Project"** أو **"إنشاء مشروع"**
3. سمي المشروع: `elwesam-restaurant` (أو أي اسم تختاره)
4. اقبل الشروط واضغط **"Continue"**
5. (اختياري) فعّل Google Analytics
6. اضغط **"Create Project"**

### 2️⃣ إضافة Web App

1. في صفحة المشروع، اضغط أيقونة الويب `</>`
2. سمي التطبيق: `Al Wesam Web App`
3. **لا تفعل** "Firebase Hosting" دلوقتي
4. اضغط **"Register App"**
5. **انسخ** الـ config object:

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

### 3️⃣ توليد VAPID Key (مفتاح Web Push)

1. في Firebase Console، اضغط ⚙️ **Project Settings**
2. اذهب لتاب **"Cloud Messaging"**
3. انزل لقسم **"Web Push certificates"**
4. اضغط **"Generate Key Pair"**
5. **انسخ المفتاح** (سلسلة طويلة تبدأ بـ "B")

### 4️⃣ إعداد التطبيق

#### أ) أنشئ ملف `.env` في جذر المشروع:

```bash
cp .env.example .env
```

#### ب) املأ القيم في `.env`:

```env
VITE_FIREBASE_API_KEY=AIzaSyXXXXXXXXXX
VITE_FIREBASE_AUTH_DOMAIN=elwesam-restaurant.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=elwesam-restaurant
VITE_FIREBASE_STORAGE_BUCKET=elwesam-restaurant.appspot.com
VITE_FIREBASE_SENDER_ID=123456789012
VITE_FIREBASE_APP_ID=1:123456789012:web:abc123def
VITE_FIREBASE_VAPID_KEY=BNxRXXXXXXXXXX...
```

#### ج) حدّث ملف Service Worker

افتح `public/firebase-messaging-sw.js` وغيّر `firebaseConfig` بنفس القيم:

```javascript
const firebaseConfig = {
  apiKey: 'AIzaSyXXXXXXXXXX',  // ← نفس الـ apiKey
  authDomain: 'elwesam-restaurant.firebaseapp.com',
  projectId: 'elwesam-restaurant',
  storageBucket: 'elwesam-restaurant.appspot.com',
  messagingSenderId: '123456789012',
  appId: '1:123456789012:web:abc123def',
};
```

> ⚠️ **مهم**: لازم تحدّث الملفين (`.env` و `firebase-messaging-sw.js`) بنفس القيم!

### 5️⃣ إعادة بناء التطبيق

```bash
npm run build
```

---

## 🏗️ البنية الكاملة (إنتاج فعلي)

في النسخة الإنتاجية الحقيقية، تحتاج:

### Backend (Node.js مثلاً)

```javascript
// install: npm install firebase-admin
const admin = require('firebase-admin');
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

// إرسال إشعار لتوكن معين
async function sendOrderNotification(token, orderId, status) {
  await admin.messaging().send({
    token,
    notification: {
      title: '👨‍🍳 بدأ تحضير طلبك!',
      body: `الشيف يعد طلبك رقم ${orderId}`,
    },
    data: { orderId, status },
    webpush: {
      headers: { Urgency: 'high' },
      notification: {
        vibrate: [300, 100, 300],
        requireInteraction: true,
        icon: '/logo-elwesam.png',
      },
    },
  });
}
```

### Database (Firestore)

```javascript
// Collection: fcm_tokens
{
  userId: "user123",
  role: "customer" | "admin",
  token: "fGxhT...",
  device: "iPhone 14",
  lastSeen: timestamp
}
```

### Flow الكامل:

```
العميل يطلب
    ↓
Front-end يبعت الطلب للـ API
    ↓
Backend يحفظ الطلب في DB
    ↓
Backend يستعلم عن FCM tokens لكل مديري المطعم
    ↓
Backend يبعت push notification لكل توكن
    ↓
كل مدير عنده التطبيق (حتى لو مقفول) يستلم الإشعار
```

---

## 🧪 اختبار الإشعارات بدون Backend

التطبيق يعمل **بدون أي إعداد** باستخدام `localStorage` كـ message bus بين التابات/النوافذ:

1. افتح التطبيق في **نافذة 1** كعميل
2. افتح التطبيق في **نافذة 2** (نفس المتصفح) → سجّل دخول كمدير
3. في نافذة 1، اعمل طلب
4. **هتلاقي نافذة 2 (المدير) تستلم إشعار + نغمة** فوراً!
5. في نافذة 2، اضغط "ابدأ التحضير"
6. **نافذة 1 (العميل) تستلم إشعار بأن الطلب اتحضر**

---

## ❓ أسئلة شائعة

### س: التطبيق يقول "FCM using localStorage fallback"؟
**ج**: ده طبيعي لو لسه ما حطيتش الـ Firebase config. التطبيق يعمل بشكل طبيعي مع نظام محلي بين تابات نفس المتصفح. لتفعيل الإشعارات الحقيقية عبر الأجهزة، اتبع خطوات الإعداد فوق.

### س: الإشعارات لا تظهر على iOS؟
**ج**: Safari/iOS لا يدعم Web Push من المتصفح. الحل:
- المستخدم يضيف التطبيق للشاشة الرئيسية (Add to Home Screen)
- بعدها هتشتغل الإشعارات

### س: كيف أختبر الإشعارات من Firebase Console مباشرة؟
**ج**:
1. Firebase Console > Cloud Messaging > "Send your first message"
2. أدخل العنوان والنص
3. اختر "Send test message"
4. أدخل الـ FCM Token (هتلاقيه في Console المتصفح بعد ما تفعّل الإشعارات في التطبيق)

---

## 🔒 ملاحظة أمنية

- **لا تكشف Firebase Admin SDK credentials** في الفرونت إند أبداً
- استخدم backend منفصل لإرسال الإشعارات
- VAPID public key آمن للنشر في الفرونت إند (هو public بطبيعته)
- استخدم Firestore Security Rules لتأمين الـ FCM tokens

---

## 📞 الدعم

لو واجهت أي مشكلة في الإعداد، راجع:
- [Firebase Web Setup Guide](https://firebase.google.com/docs/web/setup)
- [FCM JavaScript Quickstart](https://firebase.google.com/docs/cloud-messaging/js/client)
