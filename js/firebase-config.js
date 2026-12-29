/* ============================================================
   إعدادات Firebase — الملف الوحيد الذي تحتاج تعديله
   ------------------------------------------------------------
   1) افتح https://console.firebase.google.com وأنشئ مشروعاً مجانياً
   2) Project settings ⚙️ → Your apps → Web (</>) → انسخ قيم firebaseConfig
   3) الصق القيم هنا مكان كلمات PASTE_...
   (التفاصيل الكاملة في ملف الخطوات: SETUP-AR.md)
   ملاحظة: هذه القيم عامة (Public) وليست أسراراً، الحماية تتم عبر قواعد Firestore.
   ============================================================ */
export const firebaseConfig = {
  apiKey: "PASTE_API_KEY",
  authDomain: "PASTE_PROJECT_ID.firebaseapp.com",
  projectId: "PASTE_PROJECT_ID",
  storageBucket: "PASTE_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "PASTE_SENDER_ID",
  appId: "PASTE_APP_ID",
};

export const isConfigured = () =>
  !!firebaseConfig.apiKey && !String(firebaseConfig.apiKey).startsWith("PASTE") &&
  !String(firebaseConfig.projectId).startsWith("PASTE");
