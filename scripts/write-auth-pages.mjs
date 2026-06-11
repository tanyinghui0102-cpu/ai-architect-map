import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");

const joinPage = `"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Check } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { LinearBackground } from "@/components/ui/linear-background";
import { LinearCard } from "@/components/ui/linear-card";
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";
import { LinearButton } from "@/components/ui/linear-button";
import { cacheMemberLocally } from "@/lib/member-local-cache";
import { cn } from "@/lib/utils";

const steps = ["账号设置", "基本信息", "能力与案例", "优势与需求", "联系方式"];

const initialForm = {
  loginEmail: "",
  password: "",
  confirmPassword: "",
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
};

type RegisterForm = typeof initialForm;

export default function JoinPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<RegisterForm>(initialForm);
  const [loading, setLoading] = useState(false);

  function update<K extends keyof RegisterForm>(key: K, value: RegisterForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submit() {
    if (!form.loginEmail.trim() || !form.password.trim()) {
      alert("请填写登录邮箱和密码");
      setStep(0);
      return;
    }
    if (form.password.length < 6) {
      alert("密码至少 6 位");
      setStep(0);
      return;
    }
    if (form.password !== form.confirmPassword) {
      alert("两次密码不一致");
      setStep(0);
      return;
    }
    if (!form.name.trim() || !form.title.trim()) {
      alert("请至少填写姓名和一句话介绍");
      setStep(1);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "注册失败");
      cacheMemberLocally(data.member);
      router.push("/profile/edit");
    } catch (e) {
      alert(e instanceof Error ? e.message : "注册失败");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <LinearBackground />
      <AppShell activeNav="profile" layout="focused">
        <div className="mb-8 text-center">
          <p className="mb-2 text-xs font-medium uppercase tracking-widest text-[var(--muted)]">
            注册账号
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            创建 <TextGenerateEffect words="AI 架构师" className="text-[var(--accent)]" /> 名片
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            一个账号对应一张名片 · 注册后可随时登录修改
          </p>
        </div>

        <StepIndicator current={step} />

        <LinearCard className="mt-6 p-6 sm:p-8">
          <p className="mb-5 text-sm font-medium text-[var(--muted)]">
            步骤 {step + 1} / {steps.length} · {steps[step]}
          </p>

          <div className="space-y-5">
            {step === 0 && (
              <>
                <Field label="登录邮箱 *" type="email" value={form.loginEmail} onChange={(v) => update("loginEmail", v)} />
                <Field label="登录密码 *（至少 6 位）" type="password" value={form.password} onChange={(v) => update("password", v)} />
                <Field label="确认密码 *" type="password" value={form.confirmPassword} onChange={(v) => update("confirmPassword", v)} />
              </>
            )}
            {step === 1 && (
              <>
                <Field label="我是谁（姓名）*" value={form.name} onChange={(v) => update("name", v)} />
                <Field label="一句话介绍 *" placeholder="RAG 架构师 · 义乌" value={form.title} onChange={(v) => update("title", v)} />
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="所在城市" placeholder="义乌" value={form.location} onChange={(v) => update("location", v)} />
                  <Field label="学校 / 公司" value={form.org} onChange={(v) => update("org", v)} />
                </div>
                <Field label="研究方向" value={form.research} onChange={(v) => update("research", v)} />
              </>
            )}
            {step === 2 && (
              <>
                <Field label="技能标签（逗号分隔）" placeholder="RAG, Agent" value={form.skills} onChange={(v) => update("skills", v)} />
                <TextArea label="项目经历（每行：项目名 | 简介）" value={form.projects} onChange={(v) => update("projects", v)} />
              </>
            )}
            {step === 3 && (
              <>
                <TextArea label="我的优势" value={form.advantages} onChange={(v) => update("advantages", v)} />
                <TextArea label="我的需求 / 想链接的资源" value={form.needs} onChange={(v) => update("needs", v)} />
              </>
            )}
            {step === 4 && (
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="微信" value={form.wechat} onChange={(v) => update("wechat", v)} />
                <Field label="联系邮箱" value={form.email} onChange={(v) => update("email", v)} />
                <Field label="手机" value={form.phone} onChange={(v) => update("phone", v)} />
                <Field label="GitHub" value={form.github} onChange={(v) => update("github", v)} />
              </div>
            )}
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-[var(--border)] pt-6">
            <button type="button" disabled={step === 0} onClick={() => setStep((s) => s - 1)} className="rounded-lg px-4 py-2 text-sm text-[var(--muted)] disabled:opacity-30 hover:text-white">
              上一步
            </button>
            {step < steps.length - 1 ? (
              <LinearButton type="button" onClick={() => setStep((s) => s + 1)}>下一步</LinearButton>
            ) : (
              <LinearButton type="button" disabled={loading} onClick={() => void submit()}>
                {loading ? "注册中..." : "注册并创建名片"}
              </LinearButton>
            )}
          </div>
        </LinearCard>

        <p className="mt-4 text-center text-sm text-[var(--muted)]">
          已有账号？{" "}
          <Link href="/login" className="text-[var(--accent)] hover:underline">
            直接登录
          </Link>
        </p>
      </AppShell>
    </>
  );
}

function StepIndicator({ current }: { current: number }) {
  return (
    <ol className="flex items-center justify-between gap-1 overflow-x-auto">
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex min-w-0 flex-1 flex-col items-center gap-2">
            <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold", done && "border-[var(--accent)]/50 bg-[var(--accent)]/10 text-[var(--accent)]", active && "border-[var(--accent)] bg-[var(--accent)]/15 text-white", !done && !active && "border-[var(--border)] text-[var(--muted)]")}>
              {done ? <Check className="h-4 w-4" /> : i + 1}
            </div>
            <span className={cn("hidden truncate text-center text-[10px] sm:block", active ? "text-white" : "text-[var(--muted)]")}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

function Field({ label, value, onChange, placeholder, type = "text" }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-zinc-200">{label}</span>
      <input type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-white placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none" />
    </label>
  );
}

function TextArea({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-zinc-200">{label}</span>
      <textarea rows={4} value={value} onChange={(e) => onChange(e.target.value)} className="w-full resize-y rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-white placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none" />
    </label>
  );
}
`;

const profileEditPage = `"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Check, Loader2 } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { LinearBackground } from "@/components/ui/linear-background";
import { LinearCard } from "@/components/ui/linear-card";
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";
import { LinearButton } from "@/components/ui/linear-button";
import { useAuth } from "@/hooks/use-auth";
import { memberToFormData } from "@/lib/member-utils";
import { cacheMemberLocally } from "@/lib/member-local-cache";
import type { MemberFormData } from "@/types/member";
import { cn } from "@/lib/utils";

const steps = ["基本信息", "能力与案例", "优势与需求", "联系方式"];

export default function ProfileEditPage() {
  const router = useRouter();
  const { user, member, loading: authLoading } = useAuth();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<MemberFormData | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (member) {
      setForm(memberToFormData(member));
    }
  }, [member]);

  function update<K extends keyof MemberFormData>(key: K, value: MemberFormData[K]) {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  }

  async function submit() {
    if (!user || !form) return;
    if (!form.name.trim() || !form.title.trim()) {
      alert("请至少填写姓名和一句话介绍");
      setStep(0);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(\`/api/members/\${user.memberId}\`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "保存失败");
      cacheMemberLocally(data.member);
      router.push(\`/member/\${user.memberId}\`);
    } catch (e) {
      alert(e instanceof Error ? e.message : "保存失败");
    } finally {
      setSaving(false);
    }
  }

  if (authLoading || !form) {
    return (
      <>
        <LinearBackground />
        <AppShell activeNav="profile" layout="focused">
          <div className="flex justify-center py-20 text-[var(--muted)]">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        </AppShell>
      </>
    );
  }

  return (
    <>
      <LinearBackground />
      <AppShell activeNav="profile" layout="focused">
        <div className="mb-8 text-center">
          <p className="mb-2 text-xs font-medium uppercase tracking-widest text-[var(--muted)]">
            编辑名片
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            更新 <TextGenerateEffect words="我的名片" className="text-[var(--accent)]" />
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            登录账号：{user?.loginEmail} · 保存后立即对外展示
          </p>
        </div>

        <StepIndicator current={step} />

        <LinearCard className="mt-6 p-6 sm:p-8">
          <p className="mb-5 text-sm font-medium text-[var(--muted)]">
            步骤 {step + 1} / {steps.length} · {steps[step]}
          </p>

          <div className="space-y-5">
            {step === 0 && (
              <>
                <Field label="我是谁（姓名）*" value={form.name} onChange={(v) => update("name", v)} />
                <Field label="一句话介绍 *" value={form.title} onChange={(v) => update("title", v)} />
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="所在城市" value={form.location} onChange={(v) => update("location", v)} />
                  <Field label="学校 / 公司" value={form.org} onChange={(v) => update("org", v)} />
                </div>
                <Field label="研究方向" value={form.research} onChange={(v) => update("research", v)} />
              </>
            )}
            {step === 1 && (
              <>
                <Field label="技能标签（逗号分隔）" value={form.skills} onChange={(v) => update("skills", v)} />
                <TextArea label="项目经历（每行：项目名 | 简介）" value={form.projects} onChange={(v) => update("projects", v)} />
              </>
            )}
            {step === 2 && (
              <>
                <TextArea label="我的优势" value={form.advantages} onChange={(v) => update("advantages", v)} />
                <TextArea label="我的需求 / 想链接的资源" value={form.needs} onChange={(v) => update("needs", v)} />
              </>
            )}
            {step === 3 && (
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="微信" value={form.wechat ?? ""} onChange={(v) => update("wechat", v)} />
                <Field label="邮箱" value={form.email ?? ""} onChange={(v) => update("email", v)} />
                <Field label="手机" value={form.phone ?? ""} onChange={(v) => update("phone", v)} />
                <Field label="GitHub" value={form.github ?? ""} onChange={(v) => update("github", v)} />
              </div>
            )}
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-[var(--border)] pt-6">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => s - 1)}
              className="rounded-lg px-4 py-2 text-sm text-[var(--muted)] disabled:opacity-30 hover:text-white"
            >
              上一步
            </button>
            {step < steps.length - 1 ? (
              <LinearButton type="button" onClick={() => setStep((s) => s + 1)}>
                下一步
              </LinearButton>
            ) : (
              <LinearButton type="button" disabled={saving} onClick={() => void submit()}>
                {saving ? "保存中..." : "保存名片"}
              </LinearButton>
            )}
          </div>
        </LinearCard>

        <p className="mt-4 text-center text-sm text-[var(--muted)]">
          <Link href="/profile" className="text-[var(--accent)] hover:underline">
            返回账号中心
          </Link>
        </p>
      </AppShell>
    </>
  );
}

function StepIndicator({ current }: { current: number }) {
  return (
    <ol className="flex items-center justify-between gap-2">
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex flex-1 flex-col items-center gap-2">
            <div
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold",
                done && "border-[var(--accent)]/50 bg-[var(--accent)]/10 text-[var(--accent)]",
                active && "border-[var(--accent)] bg-[var(--accent)]/15 text-white",
                !done && !active && "border-[var(--border)] text-[var(--muted)]",
              )}
            >
              {done ? <Check className="h-4 w-4" /> : i + 1}
            </div>
            <span className={cn("hidden text-center text-[10px] sm:block", active ? "text-white" : "text-[var(--muted)]")}>
              {label}
            </span>
          </li>
        );
      })}
    </ol>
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
      <span className="text-sm font-medium text-zinc-200">{label}</span>
      <input
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-white placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
      />
    </label>
  );
}

function TextArea({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-zinc-200">{label}</span>
      <textarea
        rows={4}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full resize-y rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-white placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
      />
    </label>
  );
}
`;

fs.writeFileSync(path.join(root, "src/app/join/page.tsx"), joinPage, "utf8");
fs.writeFileSync(path.join(root, "src/app/profile/edit/page.tsx"), profileEditPage, "utf8");
console.log("Wrote join and profile/edit pages");
