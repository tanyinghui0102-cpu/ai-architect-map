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
    color: "border-emerald-500/20 bg-emerald-500/5 text-emerald-400",
    bar: "bg-emerald-500",
  },
  {
    key: "maybe" as const,
    label: "想了解但暂不确定",
    color: "border-amber-500/20 bg-amber-500/5 text-amber-400",
    bar: "bg-amber-500",
  },
  {
    key: "no" as const,
    label: "暂时来不了",
    color: "border-zinc-500/20 bg-zinc-500/5 text-zinc-400",
    bar: "bg-zinc-500",
  },
];

export function MeetupBanner({ stats }: MeetupBannerProps) {
  return (
    <section className="relative overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
      <div className="relative space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-md border border-[var(--border)] px-3 py-1 text-xs text-[var(--muted)]">
              <CalendarDays className="h-3.5 w-3.5" />
              本周日 · 义乌线下交流会
            </div>
            <h2 className="text-xl font-semibold text-white sm:text-2xl">实时报名统计</h2>
            <p className="max-w-xl text-sm text-[var(--muted)]">
              在下方关联名片并填写「来不来」与出发地，数据将同步到成员分布地图。
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-[var(--border)] px-4 py-3">
            <Users className="h-5 w-5 text-[var(--accent)]" />
            <div>
              <p className="text-2xl font-bold text-white">{stats.total}</p>
              <p className="text-xs text-[var(--muted)]">已收录成员</p>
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
                transition={{ delay: i * 0.08 }}
                className={cn("rounded-lg border p-4", item.color)}
              >
                <p className="text-sm font-medium">{item.label}</p>
                <p className="mt-2 text-3xl font-bold">{count}</p>
                <div className="mt-3 h-1 overflow-hidden rounded-full bg-black/30">
                  <motion.div
                    className={cn("h-full rounded-full", item.bar)}
                    initial={{ width: 0 }}
                    whileInView={{ width: `${pct}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.15 + i * 0.08 }}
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
            className="inline-flex items-center rounded-lg border border-[var(--border)] px-4 py-2 text-sm text-[var(--foreground)] transition hover:border-zinc-600"
          >
            填写名片
          </Link>
          <span className="self-center text-xs text-[var(--muted)]">
            已有名片？在下方「我的活动报名」更新状态与出发地
          </span>
        </div>
      </div>
    </section>
  );
}
