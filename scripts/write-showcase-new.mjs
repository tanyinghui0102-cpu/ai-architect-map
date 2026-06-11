import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const target = path.join(__dirname, "../src/app/showcases/new/page.tsx");

const content = `"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { LinearBackground } from "@/components/ui/linear-background";
import { AnimatedGradientText } from "@/components/ui/animated-gradient-text";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { ImageUpload } from "@/components/ui/file-upload";
import { cacheShowcaseLocally } from "@/lib/showcase-local-cache";
import type { ShowcaseFormData } from "@/types/showcase";

const initialForm: ShowcaseFormData = {
  title: "",
  description: "",
  tags: "",
  industry: "",
  outcome: "",
  link: "",
  coverImage: "",
  techStack: "",
  authorName: "",
  authorMemberId: "",
};

export default function NewShowcasePage() {
  const router = useRouter();
  const [form, setForm] = useState<ShowcaseFormData>(initialForm);
  const [loading, setLoading] = useState(false);

  function update<K extends keyof ShowcaseFormData>(key: K, value: ShowcaseFormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submit() {
    if (!form.title.trim() || !form.description.trim() || !form.authorName.trim()) {
      alert("请填写案例标题、描述和作者姓名");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/showcases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "提交失败");
      cacheShowcaseLocally(data.showcase);
      router.push("/showcases");
    } catch (e) {
      alert(e instanceof Error ? e.message : "提交失败");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <LinearBackground />
      <AppShell activeNav="showcases" layout="focused">
        <div className="mb-8 text-center">
          <p className="mb-2 text-xs font-medium uppercase tracking-widest text-neutral-500">
            项目案例库
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            上传 <AnimatedGradientText>AI 落地案例</AnimatedGradientText>
          </h1>
          <p className="mt-2 text-sm text-neutral-400">
            展示你的实战项目与交付成果 · 数据保存在云端
          </p>
        </div>

        <SpotlightCard className="p-6 sm:p-8">
          <div className="space-y-5">
            <Field label="案例标题 *" value={form.title} onChange={(v) => update("title", v)} placeholder="如：制造业知识库 RAG 系统" />
            <TextArea
              label="案例描述 *"
              value={form.description}
              onChange={(v) => update("description", v)}
              placeholder="项目背景、解决方案、你的角色…"
            />
            <Field label="作者姓名 *" value={form.authorName} onChange={(v) => update("authorName", v)} />
            <ImageUpload
              category="showcases"
              value={form.coverImage}
              onChange={(url) => update("coverImage", url)}
            />
            <Field
              label="关联名片 ID（选填）"
              value={form.authorMemberId ?? ""}
              onChange={(v) => update("authorMemberId", v)}
              placeholder="若已填写名片，可粘贴名片 ID"
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="行业" value={form.industry} onChange={(v) => update("industry", v)} placeholder="制造业 / 外贸" />
              <Field label="项目链接" value={form.link ?? ""} onChange={(v) => update("link", v)} placeholder="https://..." />
            </div>
            <Field label="能力标签（逗号分隔）" value={form.tags} onChange={(v) => update("tags", v)} placeholder="RAG, 知识库" />
            <Field label="技术栈（逗号分隔）" value={form.techStack} onChange={(v) => update("techStack", v)} placeholder="LangChain, Milvus, FastAPI" />
            <TextArea label="交付成果" value={form.outcome} onChange={(v) => update("outcome", v)} placeholder="如：检索准确率 89%，效率提升 40%" />
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-neutral-800 pt-6">
            <Link href="/showcases" className="text-sm text-neutral-500 hover:text-neutral-300">
              取消
            </Link>
            <ShimmerButton type="button" disabled={loading} onClick={() => void submit()}>
              {loading ? "上传中…" : "发布案例"}
            </ShimmerButton>
          </div>
        </SpotlightCard>
      </AppShell>
    </>
  );
}

function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-neutral-300">{label}</span>
      <input value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className="w-full rounded-lg border border-neutral-800 bg-neutral-900/80 px-4 py-3 text-sm text-white placeholder:text-neutral-600 focus:border-neutral-600 focus:outline-none focus:ring-1 focus:ring-neutral-600" />
    </label>
  );
}

function TextArea({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-neutral-300">{label}</span>
      <textarea rows={4} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className="w-full resize-y rounded-lg border border-neutral-800 bg-neutral-900/80 px-4 py-3 text-sm text-white placeholder:text-neutral-600 focus:border-neutral-600 focus:outline-none focus:ring-1 focus:ring-neutral-600" />
    </label>
  );
}
`;

fs.writeFileSync(target, content, "utf8");
console.log("Wrote", target);
