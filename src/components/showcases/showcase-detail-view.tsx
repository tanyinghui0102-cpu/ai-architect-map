"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ExternalLink, Loader2, Pencil } from "lucide-react";
import { LinearCard } from "@/components/ui/linear-card";
import { cacheShowcaseLocally, readLocalShowcaseById } from "@/lib/showcase-local-cache";
import type { Showcase } from "@/types/showcase";

export function ShowcaseDetailView({ id }: { id: string }) {
  const [showcase, setShowcase] = useState<Showcase | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setNotFound(false);

      try {
        const res = await fetch(`/api/showcases/${id}`, { cache: "no-store" });
        if (res.ok) {
          const data = (await res.json()) as { showcase: Showcase };
          if (!cancelled) setShowcase(data.showcase);
          return;
        }
      } catch {
        /* fall through */
      }

      const cached = readLocalShowcaseById(id);
      if (!cancelled) {
        if (cached) setShowcase(cached);
        else setNotFound(true);
      }
    }

    load().finally(() => {
      if (!cancelled) setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-neutral-400">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        加载案例中…
      </div>
    );
  }

  if (notFound || !showcase) {
    return (
      <LinearCard className="p-10 text-center">
        <h1 className="text-2xl font-semibold text-white">未找到该案例</h1>
        <p className="mt-3 text-sm text-neutral-400">可能是数据尚未同步，或链接已失效。</p>
        <Link
          href="/showcases"
          className="mt-6 inline-flex rounded-lg border border-neutral-700 bg-neutral-900 px-5 py-2 text-sm text-neutral-200"
        >
          返回案例库
        </Link>
      </LinearCard>
    );
  }

  return (
    <article className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-neutral-500">{showcase.authorName}</p>
          {showcase.industry && (
            <p className="mt-1 text-xs uppercase tracking-wider text-neutral-600">
              {showcase.industry}
            </p>
          )}
          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{showcase.title}</h1>
        </div>
        <Link
          href={`/showcases/${id}/edit`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm text-neutral-300 hover:border-neutral-500"
        >
          <Pencil className="h-3.5 w-3.5" />
          编辑
        </Link>
      </header>

      <LinearCard className="p-6">
        <h2 className="mb-3 text-sm font-semibold text-neutral-300">案例描述</h2>
        <p className="whitespace-pre-wrap leading-relaxed text-neutral-400">
          {showcase.description}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {showcase.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-neutral-800 bg-neutral-900 px-2.5 py-1 text-xs text-neutral-300"
            >
              {tag}
            </span>
          ))}
        </div>
      </LinearCard>

      {showcase.outcome && (
        <LinearCard className="p-6">
          <h2 className="mb-2 text-sm font-semibold text-neutral-300">交付成果</h2>
          <p className="text-sm text-emerald-400/90">{showcase.outcome}</p>
        </LinearCard>
      )}

      {showcase.techStack.length > 0 && (
        <LinearCard className="p-6">
          <h2 className="mb-3 text-sm font-semibold text-neutral-300">技术栈</h2>
          <div className="flex flex-wrap gap-2">
            {showcase.techStack.map((t) => (
              <span
                key={t}
                className="rounded-md border border-neutral-800 px-2.5 py-1 text-xs text-neutral-400"
              >
                {t}
              </span>
            ))}
          </div>
        </LinearCard>
      )}

      <div className="flex flex-wrap gap-4">
        {showcase.authorMemberId && (
          <Link
            href={`/member/${showcase.authorMemberId}`}
            className="text-sm text-neutral-300 hover:text-white"
          >
            查看作者名片 →
          </Link>
        )}
        {showcase.link && (
          <a
            href={showcase.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm text-neutral-400 hover:text-neutral-200"
          >
            项目链接
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </article>
  );
}
