import { redirect } from "next/navigation";

// الصفحة الرئيسية الحقيقية هي public/index.html (تُخدَّم على "/" عبر rewrites في next.config.ts)
export default function HomePage() {
  redirect("/index.html");
}
