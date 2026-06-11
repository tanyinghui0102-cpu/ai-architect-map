"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { mergeDemands } from "@/lib/demand-local-cache";
import type { Demand } from "@/types/demand";

const statusLabel = {
  open: "开放中",
  matching: "对接中",
  closed: "已关闭",
} as const;

const statusStyle = {
  open: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  matching: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  closed: "bg-neutral-500/10 text-neutral-400 border-neutral-500/20",
} as const;

interface DemandsListProps {
  initialDemands: Demand[];
}

export function DemandsList({ initialDemands }: DemandsListProps) {
  const [demands, setDemands] = useState(initialDemands);

  useEffect(() => {
    fetch("/api/demands", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.demands) return;
        setDemands(mergeDemands(data.demands as Demand[]));
      })
      .catch(() => setDemands(mergeDemands(initialDemands)));
  }, [initialDemands]);

  if (demands.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-neutral-800 py-16 text-center">
        <p className="text-neutral-400">暂无需求，成为第一个发布者</p>
        <Link
          href="/demands/new"
          className="mt-4 inline-flex text-sm text-neutral-300 underline-offset-4 hover:underline"
        >
          发布需求 →
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {demands.map((demand) => (
        <Link key={demand.id} href={`/demands/${demand.id}`}>
          <SpotlightCard className="block p-5 transition hover:border-neutral-600">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-semibold text-white">{demand.title}</h2>
              <span
                className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] ${statusStyle[demand.status]}`}
              >
                {statusLabel[demand.status]}
              </span>
            </div>
            {demand.company && (
              <p className="mt-1 text-xs text-neutral-500">{demand.company}</p>
            )}
            <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-neutral-400">
              {demand.description}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {demand.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-neutral-800 bg-neutral-900 px-2 py-0.5 text-xs text-neutral-300"
                >
                  {tag}
                </span>
              ))}
            </div>
            <div className="mt-4 space-y-1 text-sm text-neutral-500">
              <p>地点：{demand.location || "—"}</p>
              <p>预算：{demand.budget || "面议"}</p>
              <p>周期：{demand.timeline || "—"}</p>
            </div>
            <span className="mt-4 inline-flex text-sm text-neutral-400">查看详情 →</span>
          </SpotlightCard>
        </Link>
      ))}
    </div>
  );
}
