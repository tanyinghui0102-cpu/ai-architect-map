"use client";

import { motion } from "framer-motion";
import { CalendarDays, Users } from "lucide-react";
import Link from "next/link";
import type { MeetupStats } from "@/types/member";
import { cn } from "@/lib/utils";

interface MeetupBannerProps {
  stats: MeetupStats;
}

const items = [
  {
    key: "yes" as const,
    label: "愿意参加",
    color: "from-emerald-500/20 to-emerald-600/5 border-emerald-500/30 text-emerald-300",
    bar: "bg-emerald-400",
  },
  {
    key: "maybe" as const,
    label: "想了解但暂不确定",
    color: "from-amber-500/20 to-amber-600/5 border-amber-500/30 text-amber-300",
    bar: "bg-amber-400",
  },
  {
    key: "no" as const,
    label: "暂时来不了",
    color: "from-zinc-500/20 to-zinc-600/5 border-zinc-500/30 text-zinc-400",
    bar: "bg-zinc-500",
  },
];

export function MeetupBanner({ stats }: MeetupBannerProps) {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-violet-950/50 via-[#0f0f18] to-fuchsia-950/30 p-6 sm:p-8">
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-violet-500/20 blur-3xl" />

      <div className="relative space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs text-violet-300">
              <CalendarDays className="h-3.5 w-3.5" />
              本周日 · 义乌线下交流会
            </div>
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              实时报名统计
            </h2>
            <p className="max-w-xl text-sm text-zinc-400">
              填写名片时可选择是否参加。群内成员与外部合作方均可查看当前报名意向，方便组织线下见面。
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-black/30 px-4 py-3">
            <Users className="h-5 w-5 text-violet-400" />
            <div>
              <p className="text-2xl font-bold text-white">{stats.total}</p>
              <p className="text-xs text-zinc-500">已收录成员</p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {items.map((item, i) => {
            const count = stats[item.key];
            const pct = stats.total ? Math.round((count / stats.total) * 100) : 0;

            return (
              <motion.div
                key={item.key}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={cn(
                  "rounded-2xl border bg-gradient-to-br p-4",
                  item.color,
                )}
              >
                <p className="text-sm font-medium">{item.label}</p>
                <p className="mt-2 text-3xl font-bold">{count}</p>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/30">
                  <motion.div
                    className={cn("h-full rounded-full", item.bar)}
                    initial={{ width: 0 }}
                    whileInView={{ width: `${pct}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: 0.2 + i * 0.1 }}
                  />
                </div>
                <p className="mt-1 text-xs opacity-70">{pct}%</p>
              </motion.div>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/join"
            className="inline-flex items-center rounded-full bg-white px-5 py-2.5 text-sm font-medium text-black transition hover:bg-zinc-200"
          >
            我要报名 / 更新状态
          </Link>
          <span className="self-center text-xs text-zinc-500">
            已有名片？在详情页也可修改周日参加状态
          </span>
        </div>
      </div>
    </section>
  );
}
