import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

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
    "AI 架构师社交名片与群成员能力地图。展示技能、项目案例，统计周日义乌线下交流会报名。",
  openGraph: {
    title: "AI 架构师能力地图",
    description: "群内成员能力展示 · 对外公开 · 周日义乌线下交流",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className={`${geistSans.variable} ${geistMono.variable} h-full`}>
      <body className="min-h-full flex flex-col antialiased">{children}</body>
    </html>
  );
}
