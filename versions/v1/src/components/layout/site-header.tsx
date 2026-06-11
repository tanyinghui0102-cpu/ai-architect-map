"use client";

import Link from "next/link";
import { Brain, Plus } from "lucide-react";
import { ShimmerButton } from "@/components/ui/shimmer-button";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0a0a0f]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 shadow-lg shadow-violet-500/25">
            <Brain className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">AI 架构师能力地图</p>
            <p className="text-xs text-zinc-500">义乌交流群 · 社交名片</p>
          </div>
        </Link>

        <Link href="/join">
          <ShimmerButton className="flex items-center gap-2 text-sm">
            <Plus className="h-4 w-4" />
            填写我的名片
          </ShimmerButton>
        </Link>
      </div>
    </header>
  );
}
