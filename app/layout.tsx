import type { Metadata } from "next";
import { Be_Vietnam_Pro, Lora } from "next/font/google";

import { AiAssistantWidget } from "@/components/ai/ai-assistant-widget";
import { CursorGlow } from "@/components/layout/cursor-glow";

import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700", "800"]
});

const lora = Lora({
  subsets: ["latin", "vietnamese"],
  variable: "--font-serif",
  weight: ["400", "500", "600", "700"]
});

export const metadata: Metadata = {
  title: "thienhuu Academy — Nền Tảng Học Thực Hành AI",
  description: "Hệ thống khóa học thực hành từng bước với AI, hình ảnh trực quan, tiến độ đồng bộ và trợ lý học tập 24/7."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" data-theme="light" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('thienhuu-theme');document.documentElement.dataset.theme=(t==='dark')?'dark':'light';}catch(e){document.documentElement.dataset.theme='light';}})();`
          }}
        />
      </head>
      <body className={`${beVietnamPro.variable} ${lora.variable}`} suppressHydrationWarning>
        <CursorGlow />
        {children}
        <AiAssistantWidget />
      </body>
    </html>
  );
}
