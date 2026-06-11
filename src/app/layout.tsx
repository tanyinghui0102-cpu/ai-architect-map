import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AuthRoot } from "@/components/auth/auth-root";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#09090b",
};

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI 架构师能力地图 · 义乌交流群",
  description:
    "AI 架构师社交名片与群成员能力地图。展示技能、项目案例。",
  openGraph: {
    title: "AI 架构师能力地图",
    description: "群内成员能力展示 · 对外公开",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className={`${geistSans.variable} ${geistMono.variable} h-full`}>
      <body className="min-h-full flex flex-col antialiased">
        <AuthRoot>{children}</AuthRoot>
      </body>
    </html>
  );
}
