"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, Mic, Paperclip, Send } from "lucide-react";
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";
import { MatchResults } from "@/components/dashboard/match-results";
import { LinearCard } from "@/components/ui/linear-card";
import { LinearButton } from "@/components/ui/linear-button";
import type { MatchQueryResult } from "@/lib/match-engine";
import { cn } from "@/lib/utils";

const quickActions = [
  { label: "找技术供方", href: "/providers" },
  { label: "发布需求", href: "/demands/new" },
  { label: "上传案例", href: "/showcases/new" },
  { label: "活动报名", href: "/events" },
];

export function DialogueHero() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MatchQueryResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSend() {
    const trimmed = query.trim();
    if (!trimmed) {
      setError("请输入你的需求或问题");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "匹配失败");
      setResult(data as MatchQueryResult);
    } catch (e) {
      setError(e instanceof Error ? e.message : "匹配请求失败，请稍后重试");
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      void handleSend();
    }
  }

  return (
    <section id="dialogue" className="mb-8">
      <div className="text-center">
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-[var(--muted)]">
          AI Architect Network
        </p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
          用对话找到{" "}
          <TextGenerateEffect words="AI 搭档伙伴" className="text-[var(--accent)]" />
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
          描述你的项目或能力需求，系统会从群内供方、需求与案例中智能匹配最相关的 AI 架构师与参考项目
        </p>
      </div>

      <LinearCard className="mx-auto mt-8 max-w-3xl p-4">
        <textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={3}
          placeholder="例如：我需要做一个外贸 RAG 知识库，有多语言需求，预算4 万内 MVP…"
          className="w-full resize-none bg-transparent text-sm text-white placeholder:text-[var(--muted)] focus:outline-none"
        />
        <div className="mt-3 flex items-center justify-between border-t border-[var(--border)] pt-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--surface)]"
              aria-label="附件"
            >
              <Paperclip className="h-4 w-4" />
            </button>
            <button
              type="button"
              className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--surface)]"
              aria-label="语音"
            >
              <Mic className="h-4 w-4" />
            </button>
            <span className="hidden text-[10px] text-[var(--muted)] sm:inline">Ctrl+Enter 发送</span>
          </div>
          <LinearButton type="button" disabled={loading} onClick={() => void handleSend()}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                匹配中
              </>
            ) : (
              <>
                发送
                <Send className="h-4 w-4" />
              </>
            )}
          </LinearButton>
        </div>
        {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
      </LinearCard>

      {result && <MatchResults result={result} onClear={() => setResult(null)} />}

      <div className="mx-auto mt-4 flex max-w-3xl flex-wrap justify-center gap-2">
        {quickActions.map((action) => (
          <Link
            key={action.label}
            href={action.href}
            className={cn(
              "rounded-full border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--muted)] transition",
              "hover:border-zinc-600 hover:text-white",
            )}
          >
            {action.label}
          </Link>
        ))}
      </div>
    </section>
  );
}
