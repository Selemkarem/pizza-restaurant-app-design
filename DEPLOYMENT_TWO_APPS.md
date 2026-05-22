# 🚀 نشر التطبيقين منفصلين (Customer + Manager)

دلوقتي عندك **تطبيقين منفصلين تماماً** زي طلبات (Talabat للعميل + Talabat Restaurants للمطعم).

## 📐 البنية:

```
نفس الكود (مشروع واحد)
    ↓
يبني بناءً واحداً
    ↓
يُستخدم بشكلين:
    ├── customer.elwesam.com  → CustomerStandaloneApp فقط
    └── manager.elwesam.com   → ManagerStandaloneApp فقط
```

عند تحميل التطبيق على المتصفح، يتم تحديد نوع التطبيق بناءً على:
1. **subdomain** (manager.elwesam.com / customer.elwesam.com)
2. **path** (/manager / /)
3. **query parameter** (?app=manager / ?app=customer) — للتجربة

---

## 🌐 الطريقة الأولى: نشر بـ subdomains (الموصى بها - زي طلبات بالظبط)

### الخطوات على Vercel:

#### 1. ارفع المشروع على GitHub (مرة واحدة فقط)
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/elwesam.git
git push -u origin main
```

#### 2. اعمل **مشروعين منفصلين** في Vercel من نفس الـ Repo

##### مشروع #1: Customer App
- Project name: `elwesam-customer`
- Domain: `customer.elwesam.com` (أو `elwesam.com`)
- ✅ التطبيق يكتشف تلقائياً إنه customer (لأن hostname ميبدأش بـ manager)

##### مشروع #2: Manager App
- Project name: `elwesam-manager`
- Domain: `manager.elwesam.com`
- ✅ التطبيق يكتشف تلقائياً إنه manager (لأن hostname بيبدأ بـ `manager.`)

**هذا الأسلوب يعطي عميل تجربة:**
- `https://elwesam.com` → تطبيق الطلبات للعميل
- `https://manager.elwesam.com` → تطبيق المطعم للمدير

---

## 🌐 الطريقة الثانية: نشر بـ Paths

### مناسبة لو معاكش دومين مخصص

#### Vercel Configuration:
أنشئ ملف `vercel.json` في جذر المشروع:

```json
{
  "rewrites": [
    {
      "source": "/manager",
      "destination": "/index.html"
    },
    {
      "source": "/manager/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

#### النتيجة:
- `https://elwesam-app.vercel.app` → Customer App
- `https://elwesam-app.vercel.app/manager` → Manager App

---

## 🌐 الطريقة الثالثة: مشروعين Vercel منفصلين كلياً (الأنظف)

### لو عايز فصل تام بحيث كل تطبيق له build خاص:

#### الخطوة 1: استنسخ الـ Repo مرتين
```bash
git clone https://github.com/YOUR/elwesam.git elwesam-customer
git clone https://github.com/YOUR/elwesam.git elwesam-manager
```

#### الخطوة 2: في `elwesam-manager`، عدّل `src/main.tsx`:
```typescript
// Force manager mode always
function detectAppType(): "customer" | "manager" {
  return "manager"; // Hardcoded
}
```

#### الخطوة 3: ارفع كل واحد على Vercel كمشروع منفصل
- `elwesam-customer.vercel.app` → Customer App
- `elwesam-manager.vercel.app` → Manager App

---

## 📦 الفروقات بين التطبيقين:

| الميزة | تطبيق العميل | تطبيق المدير |
|---------|---------------|---------------|
| **الجمهور** | الزبائن العاديين | موظفي وإدارة المطعم |
| **الواجهة** | أنيقة ملونة برتقالي | عنابي/أحمر احترافي |
| **الميزات** | الطلبات / السلة / التتبع / الشكاوي | الإدارة / التقارير / إدارة القائمة |
| **تسجيل دخول** | اختياري (يمكن التصفح كضيف) | إجباري (admin/admin123) |
| **Push Notifications** | إشعارات تحديث الطلب | إشعار طلب جديد + رنة مستمرة |
| **النغمات** | نغمات لطيفة | رنة Talabat قوية متكررة |
| **حجم الـ Bundle** | أصغر (لا يحمّل كود الإدارة) | أصغر (لا يحمّل كود العميل) |

---

## 🔄 كيفية المزامنة بين التطبيقين:

### في التطوير (نفس الجهاز / نفس المتصفح):
- **BroadcastChannel API** — رسائل فورية بين tabs
- **localStorage events** — للـ fallback

### في الإنتاج (أجهزة مختلفة):
لازم تربط الإثنين بـ **Backend مشترك**:

#### الخيار الأسهل: Supabase Realtime
```typescript
// في كلا التطبيقين
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(URL, KEY);

// تطبيق العميل: يرفع الطلب
await supabase.from('orders').insert(order);

// تطبيق المدير: يشترك في الطلبات الجديدة
supabase
  .channel('orders')
  .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, (payload) => {
    // طلب جديد وصل! 🔔
    handleNewOrder(payload.new);
  })
  .subscribe();
```

📄 **انظر `DEPLOYMENT_GUIDE.md` لتفاصيل ربط Supabase + Firebase Cloud Messaging.**

---

## ✅ ملخص النشر السريع:

### الحد الأدنى (يشتغل في دقايق على Vercel):

```bash
# 1. ارفع على GitHub
git add . && git commit -m "Deploy" && git push

# 2. اربط بـ Vercel
# - اعمل Import للمشروع
# - Deploy

# 3. شارك الـ URLs:
# - للعميل: https://elwesam-app.vercel.app/
# - للمدير: https://elwesam-app.vercel.app/?app=manager
```

### الإنتاج الكامل (يحتاج Backend):
1. أنشئ مشروع Supabase
2. اضبط Firebase Cloud Messaging
3. اربط Backend مع التطبيقين
4. اشتري دومين واربطه بـ Vercel
5. اعمل subdomains: `customer.` و `manager.`

📄 **انظر `DEPLOYMENT_GUIDE.md` للتفاصيل الكاملة.**

---

## 🎯 خلاصة:

✅ **التطبيقين شغّالين منفصلين دلوقتي**
- جرّب: `/` للعميل
- جرّب: `/?app=manager` للمدير
- كل تطبيق له **build code-split منفصل** (أصغر، أسرع)
- كل تطبيق له **عنوان صفحة مختلف** (Title)
- **نظام المزامنة جاهز** للربط بين الإثنين

🚀 **جاهز للنشر على Vercel كتطبيقين منفصلين زي طلبات بالظبط!**
