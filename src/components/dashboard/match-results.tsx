"use client";

import Link from "next/link";
import { ArrowRight, Briefcase, FileText, Users } from "lucide-react";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import type { MatchQueryResult } from "@/lib/match-engine";

interface MatchResultsProps {
  result: MatchQueryResult;
  onClear?: () => void;
}

const intentLabel = {
  find_provider: "找技术供方",
  find_demand: "找需求项目",
  find_showcase: "找参考案例",
  general: "综合匹配",
};

export function MatchResults({ result, onClear }: MatchResultsProps) {
  const hasResults =
    result.members.length > 0 || result.demands.length > 0 || result.showcases.length > 0;

  return (
    <div className="mx-auto mt-6 max-w-3xl space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-neutral-500">
            匹配结果 · {intentLabel[result.intent]}
          </p>
          <p className="mt-1 text-sm text-neutral-300">{result.summary}</p>
        </div>
        {onClear && (
          <button
            type="button"
            onClick={onClear}
            className="shrink-0 text-xs text-neutral-500 hover:text-neutral-300"
          >
            清除
          </button>
        )}
      </div>

      {!hasResults && (
        <SpotlightCard className="p-6 text-center">
          <p className="text-sm text-neutral-400">
            没有足够匹配的内容。试试加上具体技能（如 RAG、Agent）或城市（如义乌）。
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Link href="/providers" className="text-xs text-neutral-300 hover:underline">
              浏览供方广场
            </Link>
            <Link href="/demands/new" className="text-xs text-neutral-300 hover:underline">
              发布需求
            </Link>
          </div>
        </SpotlightCard>
      )}

      {result.members.length > 0 && (
        <SpotlightCard className="p-4">
          <div className="mb-3 flex items-center gap-2">
            <Users className="h-4 w-4 text-neutral-400" />
            <h3 className="text-sm font-semibold text-white">推荐技术供方</h3>
          </div>
          <div className="space-y-2">
            {result.members.map(({ item, score, reasons }) => (
              <Link
                key={item.id}
                href={`/member/${item.id}`}
                className="block rounded-lg border border-neutral-800 bg-neutral-900/50 p-3 transition hover:border-neutral-600"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-white">{item.name}</p>
                    <p className="text-xs text-neutral-500">{item.title}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-400">
                    {score} 分
                  </span>
                </div>
                {reasons.length > 0 && (
                  <p className="mt-2 text-[11px] text-neutral-500">{reasons.join(" · ")}</p>
                )}
              </Link>
            ))}
          </div>
        </SpotlightCard>
      )}

      {result.demands.length > 0 && (
        <SpotlightCard className="p-4">
          <div className="mb-3 flex items-center gap-2">
            <FileText className="h-4 w-4 text-neutral-400" />
            <h3 className="text-sm font-semibold text-white">相关需求</h3>
          </div>
          <div className="space-y-2">
            {result.demands.map(({ item, score, reasons }) => (
              <Link
                key={item.id}
                href={`/demands/${item.id}`}
                className="block rounded-lg border border-neutral-800 bg-neutral-900/50 p-3 transition hover:border-neutral-600"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-white">{item.title}</p>
                  <span className="shrink-0 text-xs text-neutral-500">{score} 分</span>
                </div>
                {reasons.length > 0 && (
                  <p className="mt-1 text-[11px] text-neutral-500">{reasons.join(" · ")}</p>
                )}
              </Link>
            ))}
          </div>
        </SpotlightCard>
      )}

      {result.showcases.length > 0 && (
        <SpotlightCard className="p-4">
          <div className="mb-3 flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-neutral-400" />
            <h3 className="text-sm font-semibold text-white">参考案例</h3>
          </div>
          <div className="space-y-2">
            {result.showcases.map(({ item, score, reasons }) => (
              <Link
                key={item.id}
                href={`/showcases/${item.id}`}
                className="block rounded-lg border border-neutral-800 bg-neutral-900/50 p-3 transition hover:border-neutral-600"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-white">{item.title}</p>
                  <span className="shrink-0 text-xs text-neutral-500">{score} 分</span>
                </div>
                {reasons.length > 0 && (
                  <p className="mt-1 text-[11px] text-neutral-500">{reasons.join(" · ")}</p>
                )}
              </Link>
            ))}
          </div>
        </SpotlightCard>
      )}

      {hasResults && (
        <div className="flex justify-center">
          <Link
            href="/providers"
            className="inline-flex items-center gap-1 text-xs text-neutral-400 hover:text-neutral-200"
          >
            查看全部供方
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      )}
    </div>
  );
}
