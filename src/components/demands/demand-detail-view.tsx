"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Loader2, Pencil, Paperclip } from "lucide-react";
import { LinearCard } from "@/components/ui/linear-card";
import { useAuth } from "@/hooks/use-auth";
import { cacheDemandLocally, readLocalDemandById } from "@/lib/demand-local-cache";
import type { Demand, DemandStatus } from "@/types/demand";
import { cn } from "@/lib/utils";

const statusLabel: Record<DemandStatus, string> = {
  open: "开放中",
  matching: "对接中",
  closed: "已关闭",
};

const statusStyle: Record<DemandStatus, string> = {
  open: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  matching: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  closed: "bg-neutral-500/10 text-neutral-400 border-neutral-500/20",
};

export function DemandDetailView({ id }: { id: string }) {
  const { user } = useAuth();
  const [demand, setDemand] = useState<Demand | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const isOwner = Boolean(user && demand?.ownerId && demand.ownerId === user.id);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setNotFound(false);

      try {
        const res = await fetch(`/api/demands/${id}`, { cache: "no-store" });
        if (res.ok) {
          const data = (await res.json()) as { demand: Demand };
          if (!cancelled) setDemand(data.demand);
          return;
        }
      } catch {
        /* fall through */
      }

      const cached = readLocalDemandById(id);
      if (!cancelled) {
        if (cached) setDemand(cached);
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

  async function updateStatus(status: DemandStatus) {
    if (!demand || !isOwner) return;
    const res = await fetch(`/api/demands/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const data = (await res.json()) as { demand: Demand };
      setDemand(data.demand);
      cacheDemandLocally(data.demand);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-neutral-400">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        加载需求中…
      </div>
    );
  }

  if (notFound || !demand) {
    return (
      <LinearCard className="p-10 text-center">
        <h1 className="text-2xl font-semibold text-white">未找到该需求</h1>
        <p className="mt-3 text-sm text-neutral-400">可能是数据尚未同步，或链接已失效。</p>
        <Link
          href="/demands"
          className="mt-6 inline-flex rounded-lg border border-neutral-700 bg-neutral-900 px-5 py-2 text-sm text-neutral-200"
        >
          返回需求广场
        </Link>
      </LinearCard>
    );
  }

  return (
    <article className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span
            className={cn(
              "inline-flex rounded-full border px-2.5 py-0.5 text-xs",
              statusStyle[demand.status],
            )}
          >
            {statusLabel[demand.status]}
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">{demand.title}</h1>
          {demand.company && (
            <p className="mt-2 text-sm text-neutral-500">{demand.company}</p>
          )}
        </div>
        {isOwner && (
          <Link
            href={`/demands/${id}/edit`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm text-neutral-300 hover:border-neutral-500"
          >
            <Pencil className="h-3.5 w-3.5" />
            编辑
          </Link>
        )}
      </header>

      <LinearCard className="p-6">
        <h2 className="mb-3 text-sm font-semibold text-neutral-300">需求描述</h2>
        <p className="whitespace-pre-wrap leading-relaxed text-neutral-400">{demand.description}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {demand.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-neutral-800 bg-neutral-900 px-2.5 py-1 text-xs text-neutral-300"
            >
              {tag}
            </span>
          ))}
        </div>
      </LinearCard>

      {demand.attachments && demand.attachments.length > 0 && (
        <LinearCard className="p-6">
          <h2 className="mb-3 text-sm font-semibold text-neutral-300">需求附件</h2>
          <ul className="space-y-2">
            {demand.attachments.map((file) => (
              <li key={file.id}>
                <a
                  href={file.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-[var(--accent)] hover:underline"
                >
                  <Paperclip className="h-4 w-4" />
                  {file.name}
                </a>
              </li>
            ))}
          </ul>
        </LinearCard>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <InfoCard label="地点" value={demand.location || "—"} />
        <InfoCard label="预算" value={demand.budget || "面议"} />
        <InfoCard label="周期" value={demand.timeline || "—"} />
      </div>

      {(demand.contact.name || demand.contact.wechat || demand.contact.email) && (
        <LinearCard className="p-6">
          <h2 className="mb-3 text-sm font-semibold text-neutral-300">联系方式</h2>
          <dl className="space-y-2 text-sm">
            {demand.contact.name && <Row label="联系人" value={demand.contact.name} />}
            {demand.contact.wechat && <Row label="微信" value={demand.contact.wechat} />}
            {demand.contact.email && <Row label="邮箱" value={demand.contact.email} />}
            {demand.contact.phone && <Row label="手机" value={demand.contact.phone} />}
          </dl>
        </LinearCard>
      )}

      {isOwner && (
        <LinearCard className="p-6">
          <h2 className="mb-3 text-sm font-semibold text-neutral-300">更新对接状态</h2>
          <div className="flex flex-wrap gap-2">
            {(["open", "matching", "closed"] as DemandStatus[]).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => void updateStatus(status)}
                className={cn(
                  "rounded-lg border px-3 py-2 text-sm transition",
                  demand.status === status
                    ? "border-neutral-500 bg-neutral-800 text-white"
                    : "border-neutral-800 text-neutral-500 hover:border-neutral-600",
                )}
              >
                {statusLabel[status]}
              </button>
            ))}
          </div>
        </LinearCard>
      )}

      <Link href="/providers" className="inline-flex text-sm text-neutral-300 hover:text-white">
        查看可对接架构师 →
      </Link>
    </article>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <LinearCard className="p-4">
      <p className="text-xs text-neutral-500">{label}</p>
      <p className="mt-1 text-sm font-medium text-white">{value}</p>
    </LinearCard>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <dt className="w-16 shrink-0 text-neutral-500">{label}</dt>
      <dd className="text-neutral-300">{value}</dd>
    </div>
  );
}
