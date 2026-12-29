import type { NextConfig } from "next";

/**
 * موقع «لُغتي» ملفات ثابتة جاهزة داخل مجلد public:
 *   /            → index.html (صفحة البداية وتسجيل الدخول)
 *   /app.html    → الموقع الأصلي كاملاً (بعد الدخول أو كزائر)
 * نفس مجلد public يمكن رفعه كما هو على GitHub Pages / Netlify / Firebase Hosting.
 */
const nextConfig: NextConfig = {
  async rewrites() {
    return {
      beforeFiles: [{ source: "/", destination: "/index.html" }],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
