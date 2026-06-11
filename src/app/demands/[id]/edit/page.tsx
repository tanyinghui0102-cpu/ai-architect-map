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
import { FileUpload } from "@/components/ui/file-upload";
import { useAuth } from "@/hooks/use-auth";
import { cacheDemandLocally, readLocalDemandById } from "@/lib/demand-local-cache";
import { demandToFormData } from "@/lib/demand-utils";
import type { Demand, DemandStatus, DemandUpdateData } from "@/types/demand";
import { cn } from "@/lib/utils";

const statusOptions: { value: DemandStatus; label: string }[] = [
  { value: "open", label: "开放中" },
  { value: "matching", label: "对接中" },
  { value: "closed", label: "已关闭" },
];

export default function EditDemandPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [id, setId] = useState<string | null>(null);
  const [form, setForm] = useState<DemandUpdateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [forbidden, setForbidden] = useState(false);

  useEffect(() => {
    params.then(({ id: demandId }) => setId(demandId));
  }, [params]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace(id ? `/login?next=/demands/${id}/edit` : "/login");
    } else if (!authLoading && user && user.role !== "demander") {
      router.replace("/profile");
    }
  }, [authLoading, user, router, id]);

  useEffect(() => {
    if (!id || authLoading || !user) return;

    const demandId = id;
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        const res = await fetch(`/api/demands/${demandId}`, { cache: "no-store" });
        if (res.status === 403 || res.status === 401) {
          if (!cancelled) setForbidden(true);
          return;
        }
        if (res.ok) {
          const data = (await res.json()) as { demand: Demand };
          if (!cancelled) {
            if (data.demand.ownerId && data.demand.ownerId !== user!.id) {
              setForbidden(true);
            } else if (!data.demand.ownerId) {
              setForbidden(true);
            } else {
              setForm(demandToFormData(data.demand));
            }
          }
          return;
        }
      } catch {
        /* fall through */
      }

      const cached = readLocalDemandById(demandId);
      if (!cancelled) {
        if (cached && cached.ownerId === user!.id) setForm(demandToFormData(cached));
        else setNotFound(true);
      }
    }

    load().finally(() => {
      if (!cancelled) setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [id, authLoading, user]);

  function update<K extends keyof DemandUpdateData>(key: K, value: DemandUpdateData[K]) {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  }

  async function submit() {
    if (!id || !form) return;
    if (!form.title.trim() || !form.description.trim()) {
      alert("请填写项目标题和需求描述");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/demands/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "保存失败");
      cacheDemandLocally(data.demand);
      router.push(`/demands/${id}`);
    } catch (e) {
      alert(e instanceof Error ? e.message : "保存失败");
    } finally {
      setSaving(false);
    }
  }

  if (authLoading || loading || !form) {
    return (
      <>
        <AceternityBackground />
        <AppShell activeNav="demands" layout="focused">
          <div className="flex min-h-[40vh] items-center justify-center text-neutral-400">
            {forbidden ? (
              <div className="text-center">
                <p>无权编辑该需求</p>
                <Link href="/demands" className="mt-4 inline-block text-sm text-neutral-300">
                  返回需求广场
                </Link>
              </div>
            ) : notFound ? (
              <div className="text-center">
                <p>未找到该需求</p>
                <Link href="/demands" className="mt-4 inline-block text-sm text-neutral-300">
                  返回需求广场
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
      <AppShell activeNav="demands" layout="focused">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">编辑需求</h1>
          <p className="mt-1 text-sm text-neutral-500">修改后将同步保存到云端</p>
        </div>

        <SpotlightCard className="p-6 sm:p-8">
          <div className="space-y-5">
            <FormField label="项目标题 *" value={form.title} onChange={(v) => update("title", v)} />
            <FormTextArea label="需求描述 *" value={form.description} onChange={(v) => update("description", v)} />
            <FormField label="能力标签（逗号分隔）" value={form.tags} onChange={(v) => update("tags", v)} />
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="地点" value={form.location} onChange={(v) => update("location", v)} />
              <FormField label="公司 / 团队" value={form.company} onChange={(v) => update("company", v)} />
              <FormField label="预算范围" value={form.budget} onChange={(v) => update("budget", v)} />
              <FormField label="期望周期" value={form.timeline} onChange={(v) => update("timeline", v)} />
            </div>

            <FileUpload
              category="demands"
              value={form.attachments ?? []}
              onChange={(files) => update("attachments", files)}
              label="需求附件"
            />

            <div className="space-y-2">
              <p className="text-sm font-medium text-neutral-300">对接状态</p>
              <div className="flex flex-wrap gap-2">
                {statusOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => update("status", opt.value)}
                    className={cn(
                      "rounded-lg border px-3 py-2 text-sm transition",
                      form.status === opt.value
                        ? "border-neutral-500 bg-neutral-800 text-white"
                        : "border-neutral-800 text-neutral-500 hover:border-neutral-600",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-neutral-800 pt-5">
              <p className="mb-4 text-sm font-medium text-neutral-300">联系方式</p>
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField label="联系人" value={form.contactName ?? ""} onChange={(v) => update("contactName", v)} />
                <FormField label="微信" value={form.contactWechat ?? ""} onChange={(v) => update("contactWechat", v)} />
                <FormField label="邮箱" value={form.contactEmail ?? ""} onChange={(v) => update("contactEmail", v)} />
                <FormField label="手机" value={form.contactPhone ?? ""} onChange={(v) => update("contactPhone", v)} />
              </div>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-neutral-800 pt-6">
            <Link href={`/demands/${id}`} className="text-sm text-neutral-500 hover:text-neutral-300">
              取消
            </Link>
            <ShimmerButton type="button" disabled={saving} onClick={() => void submit()}>
              {saving ? "保存中..." : "保存修改"}
            </ShimmerButton>
          </div>
        </SpotlightCard>
      </AppShell>
    </>
  );
}
