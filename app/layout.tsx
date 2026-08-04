import type { Metadata } from "next";
import { Suspense } from "react";
import { Toaster } from "@/components/ui/sonner";
import { SiteHeader } from "@/components/site-header";
import LoginModal from "@/app/modal/login-modal";
import { pretendard, barrio, kirang } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pintage",
  description: "전 세계 빈티지샵을 지도에서 발견 · 저장 · 후기로 나누는 커뮤니티",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${pretendard.variable} ${barrio.variable} ${kirang.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SiteHeader />
        {children}
        <Suspense fallback={null}>
          <LoginModal />
        </Suspense>
        <Toaster />
      </body>
    </html>
  );
}
