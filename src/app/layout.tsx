import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "لُغتي — قاموس إنجليزي عربي وتعلّم النطق",
  description: "قاموس عربي–إنجليزي ومساحة تعلّم متكاملة.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
