"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { AuroraBackground } from "@/components/ui/aurora-background";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import type { MeetupStatus, MemberFormData } from "@/types/member";
import { cacheMemberLocally } from "@/lib/member-local-cache";
import { cn } from "@/lib/utils";

const meetupOptions: { value: MeetupStatus; label: string }[] = [
  { value: "yes", label: "我愿意参加" },
  { value: "maybe", label: "我想了解但暂不确定" },
  { value: "no", label: "我暂时来不了" },
];

const initialForm: MemberFormData = {
  name: "",
  title: "",
  location: "",
  org: "",
  research: "",
  skills: "",
  projects: "",
  advantages: "",
  needs: "",
  wechat: "",
  email: "",
  phone: "",
  github: "",
  meetupStatus: "maybe",
};

export default function JoinPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<MemberFormData>(initialForm);
  const [loading, setLoading] = useState(false);

  function update<K extends keyof MemberFormData>(key: K, value: MemberFormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submit() {
    if (!form.name.trim() || !form.title.trim()) {
      alert("请至少填写姓名和一句话介绍");
      setStep(0);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "提交失败");
      cacheMemberLocally(data.member);
      router.push(`/member/${data.member.id}`);
    } catch (e) {
      alert(e instanceof Error ? e.message : "提交失败");
    } finally {
      setLoading(false);
    }
  }

  const steps = ["基本信息", "能力与案例", "优势与需求", "联系与报名"];

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      <AuroraBackground />
      <SiteHeader />

      <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          返回首页
        </Link>

        <h1 className="text-3xl font-bold">填写我的 AI 架构师名片</h1>
        <p className="mt-2 text-zinc-400">对外公开展示 · 约 3 分钟完成</p>

        <div className="mt-8 flex gap-2">
          {steps.map((label, i) => (
            <div
              key={label}
              className={cn(
                "h-1.5 flex-1 rounded-full transition",
                i <= step ? "bg-violet-500" : "bg-white/10",
              )}
              title={label}
            />
          ))}
        </div>

        <div className="mt-8 space-y-5 rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md sm:p-8">
          {step === 0 && (
            <>
              <Field label="我是谁（姓名）*" value={form.name} onChange={(v) => update("name", v)} />
              <Field label="一句话介绍 *" placeholder="如：RAG 架构师 · 义乌" value={form.title} onChange={(v) => update("title", v)} />
              <Field label="所在城市" value={form.location} onChange={(v) => update("location", v)} />
              <Field label="学校 / 公司" value={form.org} onChange={(v) => update("org", v)} />
              <Field label="研究方向" value={form.research} onChange={(v) => update("research", v)} />
            </>
          )}

          {step === 1 && (
            <>
              <Field
                label="我会做什么（技能标签，逗号分隔）"
                placeholder="RAG, Agent, Python"
                value={form.skills}
                onChange={(v) => update("skills", v)}
              />
              <TextArea
                label="做过哪些 AI 项目（每行一个，格式：项目名 | 简介）"
                placeholder={"制造业知识库 | 准确率 89%\nAgent 工作流 | 2 周 MVP"}
                value={form.projects}
                onChange={(v) => update("projects", v)}
              />
            </>
          )}

          {step === 2 && (
            <>
              <TextArea label="我的优势是什么" value={form.advantages} onChange={(v) => update("advantages", v)} />
              <TextArea label="我现在有什么需求 / 想链接什么资源" value={form.needs} onChange={(v) => update("needs", v)} />
            </>
          )}

          {step === 3 && (
            <>
              <Field label="微信" value={form.wechat ?? ""} onChange={(v) => update("wechat", v)} />
              <Field label="邮箱" value={form.email ?? ""} onChange={(v) => update("email", v)} />
              <Field label="手机" value={form.phone ?? ""} onChange={(v) => update("phone", v)} />
              <Field label="GitHub 链接" value={form.github ?? ""} onChange={(v) => update("github", v)} />

              <div className="space-y-2">
                <p className="text-sm font-medium text-zinc-300">本周日义乌线下交流会</p>
                <div className="grid gap-2">
                  {meetupOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => update("meetupStatus", opt.value)}
                      className={cn(
                        "rounded-xl border px-4 py-3 text-left text-sm transition",
                        form.meetupStatus === opt.value
                          ? "border-violet-500/50 bg-violet-500/10 text-white"
                          : "border-white/10 text-zinc-400 hover:border-white/20",
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          <div className="flex justify-between pt-4">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => s - 1)}
              className="rounded-full px-4 py-2 text-sm text-zinc-400 disabled:opacity-30 hover:text-white"
            >
              上一步
            </button>
            {step < steps.length - 1 ? (
              <ShimmerButton type="button" onClick={() => setStep((s) => s + 1)}>
                下一步
              </ShimmerButton>
            ) : (
              <ShimmerButton type="button" disabled={loading} onClick={submit}>
                {loading ? "提交中..." : "发布我的名片"}
              </ShimmerButton>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-zinc-300">{label}</span>
      <input
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-violet-500/50 focus:outline-none"
      />
    </label>
  );
}

function TextArea({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-zinc-300">{label}</span>
      <textarea
        rows={4}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full resize-y rounded-xl border border-white/10 bg-black/30 px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-violet-500/50 focus:outline-none"
      />
    </label>
  );
}
