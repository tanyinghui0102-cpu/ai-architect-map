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
import type { UserRole } from "@/types/user";
import { cn } from "@/lib/utils";

const architectSteps = ["账号设置", "基本信息", "能力与案例", "优势与需求", "联系方式"];
const demanderSteps = ["账号设置", "基本信息", "联系方式"];

const initialForm = {
  loginEmail: "",
  password: "",
  confirmPassword: "",
  name: "",
  title: "",
  location: "",
  org: "",
  company: "",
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
  const [role, setRole] = useState<UserRole | null>(null);
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<RegisterForm>(initialForm);
  const [loading, setLoading] = useState(false);

  const steps = role === "demander" ? demanderSteps : architectSteps;

  function update<K extends keyof RegisterForm>(key: K, value: RegisterForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submit() {
    if (!role) return;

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
    if (!form.name.trim()) {
      alert("请填写姓名或称呼");
      setStep(1);
      return;
    }
    if (role === "architect" && !form.title.trim()) {
      alert("请填写一句话介绍");
      setStep(1);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "注册失败");
      if (data.member) cacheMemberLocally(data.member);
      router.push(role === "architect" ? "/profile/edit" : "/demands/new");
    } catch (e) {
      alert(e instanceof Error ? e.message : "注册失败");
    } finally {
      setLoading(false);
    }
  }

  if (!role) {
    return (
      <>
        <LinearBackground />
        <AppShell activeNav="profile" layout="focused">
          <div className="mb-8 text-center">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              选择 <TextGenerateEffect words="注册身份" className="text-[var(--accent)]" />
            </h1>
            <p className="mt-2 text-sm text-[var(--muted)]">同一登录体系，不同能力入口</p>
          </div>
          <div className="mx-auto grid max-w-lg gap-4 sm:grid-cols-2">
            <RoleCard
              title="AI 架构师"
              desc="创建个人名片，展示能力与案例，对接项目需求"
              onSelect={() => setRole("architect")}
            />
            <RoleCard
              title="项目需求方"
              desc="发布 AI 项目需求，上传需求文档，寻找架构师对接"
              onSelect={() => setRole("demander")}
            />
          </div>
          <p className="mt-6 text-center text-sm text-[var(--muted)]">
            已有账号？{" "}
            <Link href="/login" className="text-[var(--accent)] hover:underline">直接登录</Link>
          </p>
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
            {role === "architect" ? "架构师注册" : "需求方注册"}
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            创建 <TextGenerateEffect words={role === "architect" ? "AI 架构师名片" : "需求方账号"} className="text-[var(--accent)]" />
          </h1>
          <button type="button" onClick={() => { setRole(null); setStep(0); }} className="mt-2 text-xs text-[var(--muted)] hover:text-white">
            重新选择身份
          </button>
        </div>

        <StepIndicator steps={steps} current={step} />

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
            {step === 1 && role === "architect" && (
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
            {step === 1 && role === "demander" && (
              <>
                <Field label="称呼 / 姓名 *" value={form.name} onChange={(v) => update("name", v)} />
                <Field label="公司 / 团队" value={form.company} onChange={(v) => update("company", v)} />
                <Field label="所在城市" placeholder="义乌" value={form.location} onChange={(v) => update("location", v)} />
              </>
            )}
            {step === 2 && role === "architect" && (
              <>
                <Field label="技能标签（逗号分隔）" placeholder="RAG, Agent" value={form.skills} onChange={(v) => update("skills", v)} />
                <TextArea label="项目经历（每行：项目名 | 简介）" value={form.projects} onChange={(v) => update("projects", v)} />
              </>
            )}
            {step === 3 && role === "architect" && (
              <>
                <TextArea label="我的优势" value={form.advantages} onChange={(v) => update("advantages", v)} />
                <TextArea label="我的需求 / 想链接的资源" value={form.needs} onChange={(v) => update("needs", v)} />
              </>
            )}
            {((step === 4 && role === "architect") || (step === 2 && role === "demander")) && (
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="微信" value={form.wechat} onChange={(v) => update("wechat", v)} />
                <Field label="联系邮箱" value={form.email} onChange={(v) => update("email", v)} />
                <Field label="手机" value={form.phone} onChange={(v) => update("phone", v)} />
                {role === "architect" && <Field label="GitHub" value={form.github} onChange={(v) => update("github", v)} />}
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
                {loading ? "注册中..." : role === "architect" ? "注册并创建名片" : "注册并发布需求"}
              </LinearButton>
            )}
          </div>
        </LinearCard>
      </AppShell>
    </>
  );
}

function RoleCard({ title, desc, onSelect }: { title: string; desc: string; onSelect: () => void }) {
  return (
    <button type="button" onClick={onSelect} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 text-left transition hover:border-[var(--accent)]/50 hover:bg-[var(--accent)]/5">
      <p className="text-lg font-semibold text-white">{title}</p>
      <p className="mt-2 text-sm text-[var(--muted)]">{desc}</p>
    </button>
  );
}

function StepIndicator({ steps, current }: { steps: string[]; current: number }) {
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

const profilePage = `"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { LinearBackground } from "@/components/ui/linear-background";
import { LinearCard } from "@/components/ui/linear-card";
import { LinearButton } from "@/components/ui/linear-button";
import { useAuth } from "@/hooks/use-auth";
import type { Demand } from "@/types/demand";

export default function ProfilePage() {
  const router = useRouter();
  const { user, member, loading, logout } = useAuth();
  const [demands, setDemands] = useState<Demand[]>([]);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (user?.role === "demander") {
      void fetch("/api/auth/me/demands", { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => setDemands(d.demands ?? []))
        .catch(() => setDemands([]));
    }
  }, [user?.role]);

  if (loading || !user) {
    return (
      <>
        <LinearBackground />
        <AppShell activeNav="profile" layout="focused">
          <p className="text-center text-[var(--muted)]">加载中...</p>
        </AppShell>
      </>
    );
  }

  const isDemander = user.role === "demander";

  return (
    <>
      <LinearBackground />
      <AppShell activeNav="profile" layout="focused">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-white">我的账号</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            {user.loginEmail} · {isDemander ? "需求方" : "AI 架构师"}
          </p>
        </div>

        {isDemander ? (
          <LinearCard className="mx-auto max-w-lg space-y-4 p-6">
            <div>
              <p className="text-lg font-semibold text-white">{user.displayName ?? "需求方用户"}</p>
              {user.company && <p className="text-sm text-[var(--muted)]">{user.company}</p>}
            </div>
            <Link href="/demands/new" className="block">
              <LinearButton className="w-full justify-center">发布新需求</LinearButton>
            </Link>
            <div className="border-t border-[var(--border)] pt-4">
              <p className="mb-3 text-sm font-medium text-white">我的需求 ({demands.length})</p>
              {demands.length === 0 ? (
                <p className="text-sm text-[var(--muted)]">还没有发布需求</p>
              ) : (
                <ul className="space-y-2">
                  {demands.map((d) => (
                    <li key={d.id}>
                      <Link href={\`/demands/\${d.id}\`} className="block rounded-lg border border-[var(--border)] px-3 py-2 text-sm text-zinc-200 hover:border-[var(--accent)]/40">
                        {d.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <button type="button" onClick={() => void logout().then(() => router.push("/login"))} className="w-full text-sm text-[var(--muted)] hover:text-white">
              退出登录
            </button>
          </LinearCard>
        ) : member ? (
          <LinearCard className="mx-auto max-w-md space-y-4 p-6">
            <div>
              <p className="text-lg font-semibold text-white">{member.name}</p>
              <p className="text-sm text-[var(--muted)]">{member.title}</p>
            </div>
            <Link href="/profile/edit" className="block">
              <LinearButton className="w-full justify-center">编辑名片信息</LinearButton>
            </Link>
            <Link href={\`/member/\${member.id}\`} className="block text-center text-sm text-[var(--accent)] hover:underline">
              查看公开名片
            </Link>
            <button type="button" onClick={() => void logout().then(() => router.push("/login"))} className="w-full text-sm text-[var(--muted)] hover:text-white">
              退出登录
            </button>
          </LinearCard>
        ) : (
          <LinearCard className="mx-auto max-w-md p-6 text-center text-[var(--muted)]">
            名片数据加载失败
          </LinearCard>
        )}
      </AppShell>
    </>
  );
}
`;

fs.writeFileSync(path.join(root, "src/app/join/page.tsx"), joinPage, "utf8");
fs.writeFileSync(path.join(root, "src/app/profile/page.tsx"), profilePage, "utf8");
console.log("Wrote join and profile pages with role support");
