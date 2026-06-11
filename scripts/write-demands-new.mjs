import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const target = path.join(__dirname, "../src/app/demands/new/page.tsx");

const content = `"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { LinearBackground } from "@/components/ui/linear-background";
import { AnimatedGradientText } from "@/components/ui/animated-gradient-text";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { FileUpload } from "@/components/ui/file-upload";
import { useAuth } from "@/hooks/use-auth";
import { cacheDemandLocally } from "@/lib/demand-local-cache";
import type { DemandFormData } from "@/types/demand";

const initialForm: DemandFormData = {
  title: "",
  description: "",
  tags: "",
  location: "",
  budget: "",
  timeline: "",
  company: "",
  contactName: "",
  contactWechat: "",
  contactEmail: "",
  contactPhone: "",
  attachments: [],
};

export default function NewDemandPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [form, setForm] = useState<DemandFormData>(initialForm);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login?next=/demands/new");
    } else if (!authLoading && user && user.role !== "demander") {
      router.replace("/profile");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (user?.role === "demander") {
      setForm((prev) => ({
        ...prev,
        contactName: prev.contactName || user.displayName || "",
        company: prev.company || user.company || "",
        contactEmail: prev.contactEmail || user.loginEmail,
      }));
    }
  }, [user]);

  function update<K extends keyof DemandFormData>(key: K, value: DemandFormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submit() {
    if (!form.title.trim() || !form.description.trim()) {
      alert("请填写项目标题和需求描述");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/demands", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "提交失败");
      cacheDemandLocally(data.demand);
      router.push(\`/demands/\${data.demand.id}\`);
    } catch (e) {
      alert(e instanceof Error ? e.message : "提交失败");
    } finally {
      setLoading(false);
    }
  }

  if (authLoading || !user) {
    return (
      <>
        <LinearBackground />
        <AppShell activeNav="demands" layout="focused">
          <p className="text-center text-[var(--muted)]">加载中...</p>
        </AppShell>
      </>
    );
  }

  return (
    <>
      <LinearBackground />
      <AppShell activeNav="demands" layout="focused">
        <div className="mb-8 text-center">
          <p className="mb-2 text-xs font-medium uppercase tracking-widest text-neutral-500">需求广场</p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            发布 <AnimatedGradientText>AI 项目需求</AnimatedGradientText>
          </h1>
          <p className="mt-2 text-sm text-neutral-400">登录后发布，仅你本人可编辑 · 数据保存在云端</p>
        </div>

        <SpotlightCard className="p-6 sm:p-8">
          <div className="space-y-5">
            <Field label="项目标题 *" value={form.title} onChange={(v) => update("title", v)} placeholder="如：外贸企业 AI 销售助手" />
            <TextArea label="需求描述 *" value={form.description} onChange={(v) => update("description", v)} placeholder="详细描述项目背景、目标、数据情况、期望交付物…" />
            <Field label="能力标签（逗号分隔）" value={form.tags} onChange={(v) => update("tags", v)} placeholder="RAG, Agent, 知识库" />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="地点" value={form.location} onChange={(v) => update("location", v)} placeholder="义乌" />
              <Field label="公司 / 团队" value={form.company} onChange={(v) => update("company", v)} />
              <Field label="预算范围" value={form.budget} onChange={(v) => update("budget", v)} placeholder="5-15 万" />
              <Field label="期望周期" value={form.timeline} onChange={(v) => update("timeline", v)} placeholder="4 周内 MVP" />
            </div>
            <FileUpload category="demands" value={form.attachments ?? []} onChange={(files) => update("attachments", files)} label="需求附件（可选）" hint="可上传需求文档、Brief 等，支持 PDF、Word、图片" />
            <div className="border-t border-neutral-800 pt-5">
              <p className="mb-4 text-sm font-medium text-neutral-300">联系方式（选填）</p>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="联系人" value={form.contactName ?? ""} onChange={(v) => update("contactName", v)} />
                <Field label="微信" value={form.contactWechat ?? ""} onChange={(v) => update("contactWechat", v)} />
                <Field label="邮箱" value={form.contactEmail ?? ""} onChange={(v) => update("contactEmail", v)} />
                <Field label="手机" value={form.contactPhone ?? ""} onChange={(v) => update("contactPhone", v)} />
              </div>
            </div>
          </div>
          <div className="mt-8 flex items-center justify-between border-t border-neutral-800 pt-6">
            <Link href="/demands" className="text-sm text-neutral-500 hover:text-neutral-300">取消</Link>
            <ShimmerButton type="button" disabled={loading} onClick={() => void submit()}>{loading ? "发布中…" : "发布需求"}</ShimmerButton>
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
      <textarea rows={5} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className="w-full resize-y rounded-lg border border-neutral-800 bg-neutral-900/80 px-4 py-3 text-sm text-white placeholder:text-neutral-600 focus:border-neutral-600 focus:outline-none focus:ring-1 focus:ring-neutral-600" />
    </label>
  );
}
`;

fs.writeFileSync(target, content, "utf8");
console.log("Wrote", target);
