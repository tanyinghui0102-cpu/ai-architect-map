"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { mergeShowcases } from "@/lib/showcase-local-cache";
import type { Member } from "@/types/member";
import type { Showcase } from "@/types/showcase";

interface MemberProject {
  name: string;
  desc: string;
  link?: string;
  memberName: string;
  memberId: string;
  source: "member";
}

interface ShowcaseItem extends Showcase {
  source: "showcase";
}

type DisplayItem = MemberProject | ShowcaseItem;

interface ShowcasesListProps {
  initialShowcases: Showcase[];
  members: Member[];
}

export function ShowcasesList({ initialShowcases, members }: ShowcasesListProps) {
  const [showcases, setShowcases] = useState(initialShowcases);

  useEffect(() => {
    fetch("/api/showcases", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.showcases) return;
        setShowcases(mergeShowcases(data.showcases as Showcase[]));
      })
      .catch(() => setShowcases(mergeShowcases(initialShowcases)));
  }, [initialShowcases]);

  const memberProjects: MemberProject[] = members.flatMap((m) =>
    m.projects.map((p) => ({
      ...p,
      memberName: m.name,
      memberId: m.id,
      source: "member" as const,
    })),
  );

  const uploaded: ShowcaseItem[] = showcases.map((s) => ({ ...s, source: "showcase" as const }));

  const items: DisplayItem[] = [...uploaded, ...memberProjects];

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-neutral-800 py-16 text-center">
        <p className="text-neutral-400">暂无案例，上传你的第一个 AI 落地项目</p>
        <Link
          href="/showcases/new"
          className="mt-4 inline-flex text-sm text-neutral-300 underline-offset-4 hover:underline"
        >
          上传案例 →
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {items.map((item, i) => {
        if (item.source === "showcase") {
          return (
            <Link key={item.id} href={`/showcases/${item.id}`}>
              <SpotlightCard className="flex h-full flex-col p-5 transition hover:border-neutral-600">
                <p className="text-xs text-neutral-500">{item.authorName}</p>
                {item.industry && (
                  <p className="mt-0.5 text-[10px] uppercase tracking-wider text-neutral-600">
                    {item.industry}
                  </p>
                )}
                <h2 className="mt-1 text-base font-semibold text-white">{item.title}</h2>
                <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-neutral-400">
                  {item.description}
                </p>
                {item.outcome && (
                  <p className="mt-2 text-xs text-emerald-400/90">{item.outcome}</p>
                )}
                {item.techStack.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {item.techStack.slice(0, 4).map((t) => (
                      <span
                        key={t}
                        className="rounded border border-neutral-800 px-1.5 py-0.5 text-[10px] text-neutral-400"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
                <span className="mt-4 text-sm text-neutral-400">查看详情 →</span>
              </SpotlightCard>
            </Link>
          );
        }

        return (
          <SpotlightCard
            key={`${item.memberId}-${item.name}-${i}`}
            className="flex flex-col p-5"
          >
            <p className="text-xs text-neutral-500">{item.memberName}</p>
            <p className="mt-0.5 text-[10px] uppercase tracking-wider text-neutral-600">
              来自名片
            </p>
            <h2 className="mt-1 text-base font-semibold text-white">{item.name}</h2>
            <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-neutral-400">
              {item.desc}
            </p>
            <Link
              href={`/member/${item.memberId}`}
              className="mt-4 text-sm text-neutral-300 hover:text-white"
            >
              查看作者名片 →
            </Link>
          </SpotlightCard>
        );
      })}
    </div>
  );
}
