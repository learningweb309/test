# لُغتي — خطوات تفعيل تسجيل الدخول بجوجل (مجاني بالكامل)

## كيف يعمل النظام؟

| الملف | وظيفته |
|---|---|
| `index.html` | **صفحة البداية**: دخول بجوجل أو «المتابعة كزائر» |
| `app.html` | **موقعك الأصلي كما هو** (كل المحتوى لم يتغيّر) |
| `js/firebase-config.js` | **الملف الوحيد الذي تعدّله** (إعدادات Firebase) |
| `js/lg-cloud.js` / `js/lg-sync.js` | الدخول + مزامنة المحفوظات والإعدادات مع حساب جوجل |
| `firestore.rules` | قواعد الأمان (كل مستخدم يرى بياناته فقط) |

* **زائر**: كل شيء يعمل، والمحفوظات تُحفظ على هذا المتصفح فقط (كما كان).
* **حساب جوجل**: المكتبة (الكلمات/التعبيرات/القواعد/الأفعال المحفوظة)، الإعدادات، نتائج النطق، تقدّم التعلّم و PTE… تُحفظ تلقائياً في السحابة، وتجدها من أي جهاز بنفس الحساب.
* أول مرة تدخل بحساب جديد: ما كان محفوظاً عندك كزائر على الجهاز يُنقل تلقائياً إلى حسابك.

التكلفة: **صفر**. خطة Firebase المجانية (Spark) تكفي آلاف المستخدمين لهذا الاستخدام، ولا تحتاج بطاقة بنكية.

---

## الخطوات (حوالي 10 دقائق)

### 1) أنشئ مشروع Firebase
1. ادخل https://console.firebase.google.com بحساب جوجل الخاص بك.
2. **Create a project** ← اكتب اسماً (مثلاً `lughaty`) ← تجاهل Google Analytics ← **Create**.

### 2) فعّل الدخول بجوجل
1. من القائمة: **Build ← Authentication ← Get started**.
2. تبويب **Sign-in method** ← **Google** ← **Enable**.
3. اختر **Support email** (بريدك) ← **Save**.

### 3) أنشئ قاعدة البيانات (Firestore)
1. **Build ← Firestore Database ← Create database**.
2. اختر أي موقع قريب (مثلاً `eur3` أو `me-central1`) ← **Start in production mode** ← **Create**.
3. تبويب **Rules** ← احذف كل المحتوى والصق محتوى ملف `firestore.rules` ← **Publish**.

### 4) أضف نطاق موقعك (مهم جداً)
**Authentication ← Settings ← Authorized domains ← Add domain** وأضف:
* `learningweb309.github.io` (نطاق موقعك على GitHub Pages)
* أي نطاق آخر ستشغّل منه الموقع (`localhost` موجود تلقائياً).

### 5) انسخ إعدادات الربط
1. **Project settings ⚙️ ← General ← Your apps ← أيقونة الويب `</>`**.
2. اكتب اسماً للتطبيق ← **Register app** (لا تفعّل Hosting).
3. ستظهر لك `firebaseConfig`. افتح الملف `js/firebase-config.js` وضع القيم مكان `PASTE_...`:

```js
export const firebaseConfig = {
  apiKey: "AIza....",
  authDomain: "lughaty-xxxx.firebaseapp.com",
  projectId: "lughaty-xxxx",
  storageBucket: "lughaty-xxxx.firebasestorage.app",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcdef",
};
```
> هذه القيم **ليست أسراراً** (تظهر لأي زائر في أي موقع Firebase). الحماية الحقيقية هي قواعد Firestore من الخطوة 3.
> لا تضف قيود «HTTP referrers» على مفتاح الـ API، واتركه على الإعداد الافتراضي.

### 6) ارفع الملفات على GitHub Pages
ارفع **محتويات مجلد `public/`** إلى مستودع الموقع (`test`) واستبدل الملفات القديمة:

```
index.html     ← صفحة البداية (تستبدل index.html القديم)
app.html       ← موقعك الأصلي
css/login.css
js/…           (firebase-config.js, lg-cloud.js, lg-sync.js, lg-gate.js, login.js)
favicon.svg  icon-192.png  icon-512.png
```
بعد دقيقة افتح: https://learningweb309.github.io/test/ ← ستظهر صفحة الدخول.

### 7) جرّب
1. اضغط **المتابعة باستخدام جوجل** وسجّل الدخول.
2. احفظ كلمة بالقلب ❤️ ← ستظهر لحظياً رسالة صغيرة «تم الحفظ في حسابك».
3. افتح الموقع من جهاز/متصفح آخر وادخل بنفس الحساب ← ستجد مكتبتك كما هي.
4. للتأكد من الحفظ: Firebase ← Firestore ← `users` ← (المستخدم) ← `kv`.

---

## أسئلة شائعة
* **تظهر رسالة «النطاق غير مضاف»**: أعد الخطوة 4 وأضف النطاق الظاهر في الرسالة بالضبط.
* **تظهر رسالة «قواعد Firestore لم تُنشر»**: أعد الخطوة 3 (Rules ← Publish).
* **زر جوجل لا يعمل وأرى تنبيهاً برتقالياً**: لم تُلصق إعدادات Firebase بعد (الخطوة 5).
* **هل يمكن لأي شخص التسجيل؟** نعم، أي حساب جوجل. يمكنك تقييد ذلك لاحقاً من Firebase إن أردت.
* **الدخول كزائر** يعمل دائماً حتى لو لم تُكمل الإعداد.
* **تشغيل محلي للتجربة**: `npx serve public` ثم افتح `http://localhost:3000` (النطاق `localhost` مضاف افتراضياً).
