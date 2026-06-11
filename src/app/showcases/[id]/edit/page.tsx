"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { AceternityBackground } from "@/components/ui/aceternity-background";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { FormField, FormTextArea } from "@/components/ui/form-fields";
import { ImageUpload } from "@/components/ui/file-upload";
import { cacheShowcaseLocally, readLocalShowcaseById } from "@/lib/showcase-local-cache";
import { showcaseToFormData } from "@/lib/showcase-utils";
import type { Showcase, ShowcaseFormData } from "@/types/showcase";

export default function EditShowcasePage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const [id, setId] = useState<string | null>(null);
  const [form, setForm] = useState<ShowcaseFormData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    params.then(({ id: showcaseId }) => setId(showcaseId));
  }, [params]);

  useEffect(() => {
    if (!id) return;

    const showcaseId = id;
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        const res = await fetch(`/api/showcases/${showcaseId}`, { cache: "no-store" });
        if (res.ok) {
          const data = (await res.json()) as { showcase: Showcase };
          if (!cancelled) setForm(showcaseToFormData(data.showcase));
          return;
        }
      } catch {
        /* fall through */
      }

      const cached = readLocalShowcaseById(showcaseId);
      if (!cancelled) {
        if (cached) setForm(showcaseToFormData(cached));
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

  function update<K extends keyof ShowcaseFormData>(key: K, value: ShowcaseFormData[K]) {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  }

  async function submit() {
    if (!id || !form) return;
    if (!form.title.trim() || !form.description.trim() || !form.authorName.trim()) {
      alert("请填写案例标题、描述和作者姓名");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/showcases/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "保存失败");
      cacheShowcaseLocally(data.showcase);
      router.push(`/showcases/${id}`);
    } catch (e) {
      alert(e instanceof Error ? e.message : "保存失败");
    } finally {
      setSaving(false);
    }
  }

  if (loading || !form) {
    return (
      <>
        <AceternityBackground />
        <AppShell activeNav="showcases" layout="focused">
          <div className="flex min-h-[40vh] items-center justify-center text-neutral-400">
            {notFound ? (
              <div className="text-center">
                <p>未找到该案例</p>
                <Link href="/showcases" className="mt-4 inline-block text-sm text-neutral-300">
                  返回案例库
                </Link>
              </div>
            ) : (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                加载中...
              </>
            )}
          </div>
        </AppShell>
      </>
    );
  }

  return (
    <>
      <AceternityBackground />
      <AppShell activeNav="showcases" layout="focused">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">编辑案例</h1>
          <p className="mt-1 text-sm text-neutral-500">修改后将同步保存到云端</p>
        </div>

        <SpotlightCard className="p-6 sm:p-8">
          <div className="space-y-5">
            <FormField label="案例标题 *" value={form.title} onChange={(v) => update("title", v)} />
            <FormTextArea label="案例描述 *" value={form.description} onChange={(v) => update("description", v)} />
            <FormField label="作者姓名 *" value={form.authorName} onChange={(v) => update("authorName", v)} />
            <ImageUpload
              category="showcases"
              value={form.coverImage}
              onChange={(url) => update("coverImage", url)}
            />
            <FormField
              label="关联名片 ID（选填）"
              value={form.authorMemberId ?? ""}
              onChange={(v) => update("authorMemberId", v)}
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="行业" value={form.industry} onChange={(v) => update("industry", v)} />
              <FormField label="项目链接" value={form.link ?? ""} onChange={(v) => update("link", v)} />
            </div>
            <FormField label="能力标签（逗号分隔）" value={form.tags} onChange={(v) => update("tags", v)} />
            <FormField label="技术栈（逗号分隔）" value={form.techStack} onChange={(v) => update("techStack", v)} />
            <FormTextArea label="交付成果" value={form.outcome} onChange={(v) => update("outcome", v)} />
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-neutral-800 pt-6">
            <Link href={`/showcases/${id}`} className="text-sm text-neutral-500 hover:text-neutral-300">
              取消
            </Link>
            <ShimmerButton type="button" disabled={saving} onClick={submit}>
              {saving ? "保存中..." : "保存修改"}
            </ShimmerButton>
          </div>
        </SpotlightCard>
      </AppShell>
    </>
  );
}
