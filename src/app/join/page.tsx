"use client";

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
import { useAuth } from "@/hooks/use-auth";
import type { UserRole } from "@/types/user";
import { cn } from "@/lib/utils";

const architectSteps = ["????", "????", "?????", "?????", "????"];
const demanderSteps = ["????", "????", "????"];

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
  const { setSession } = useAuth();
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
      alert("??????????");
      setStep(0);
      return;
    }
    if (form.password.length < 6) {
      alert("???? 6 ?");
      setStep(0);
      return;
    }
    if (form.password !== form.confirmPassword) {
      alert("???????");
      setStep(0);
      return;
    }
    if (!form.name.trim()) {
      alert("????????");
      setStep(1);
      return;
    }
    if (role === "architect" && !form.title.trim()) {
      alert("????????");
      setStep(1);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ ...form, role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "????");
      if (data.member) cacheMemberLocally(data.member);
      setSession({ user: data.user, member: data.member ?? null });
      router.push(role === "architect" ? "/profile/edit" : "/demands/new");
    } catch (e) {
      alert(e instanceof Error ? e.message : "????");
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
              ?? <TextGenerateEffect words="????" className="text-[var(--accent)]" />
            </h1>
            <p className="mt-2 text-sm text-[var(--muted)]">?????????????</p>
          </div>
          <div className="mx-auto grid max-w-lg gap-4 sm:grid-cols-2">
            <RoleCard
              title="AI ???"
              desc="?????????????????????"
              onSelect={() => setRole("architect")}
            />
            <RoleCard
              title="?????"
              desc="?? AI ???????????????????"
              onSelect={() => setRole("demander")}
            />
          </div>
          <p className="mt-6 text-center text-sm text-[var(--muted)]">
            ?????{" "}
            <Link href="/login" className="text-[var(--accent)] hover:underline">????</Link>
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
            {role === "architect" ? "?????" : "?????"}
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            ?? <TextGenerateEffect words={role === "architect" ? "AI ?????" : "?????"} className="text-[var(--accent)]" />
          </h1>
          <button type="button" onClick={() => { setRole(null); setStep(0); }} className="mt-2 text-xs text-[var(--muted)] hover:text-white">
            ??????
          </button>
        </div>

        <StepIndicator steps={steps} current={step} />

        <LinearCard className="mt-6 p-6 sm:p-8">
          <p className="mb-5 text-sm font-medium text-[var(--muted)]">
            ?? {step + 1} / {steps.length} ? {steps[step]}
          </p>

          <div className="space-y-5">
            {step === 0 && (
              <>
                <Field label="???? *" type="email" value={form.loginEmail} onChange={(v) => update("loginEmail", v)} />
                <Field label="???? *??? 6 ??" type="password" value={form.password} onChange={(v) => update("password", v)} />
                <Field label="???? *" type="password" value={form.confirmPassword} onChange={(v) => update("confirmPassword", v)} />
              </>
            )}
            {step === 1 && role === "architect" && (
              <>
                <Field label="???????*" value={form.name} onChange={(v) => update("name", v)} />
                <Field label="????? *" placeholder="RAG ??? ? ??" value={form.title} onChange={(v) => update("title", v)} />
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="????" placeholder="??" value={form.location} onChange={(v) => update("location", v)} />
                  <Field label="?? / ??" value={form.org} onChange={(v) => update("org", v)} />
                </div>
                <Field label="????" value={form.research} onChange={(v) => update("research", v)} />
              </>
            )}
            {step === 1 && role === "demander" && (
              <>
                <Field label="?? / ?? *" value={form.name} onChange={(v) => update("name", v)} />
                <Field label="?? / ??" value={form.company} onChange={(v) => update("company", v)} />
                <Field label="????" placeholder="??" value={form.location} onChange={(v) => update("location", v)} />
              </>
            )}
            {step === 2 && role === "architect" && (
              <>
                <Field label="??????????" placeholder="RAG, Agent" value={form.skills} onChange={(v) => update("skills", v)} />
                <TextArea label="??????????? | ???" value={form.projects} onChange={(v) => update("projects", v)} />
              </>
            )}
            {step === 3 && role === "architect" && (
              <>
                <TextArea label="????" value={form.advantages} onChange={(v) => update("advantages", v)} />
                <TextArea label="???? / ??????" value={form.needs} onChange={(v) => update("needs", v)} />
              </>
            )}
            {((step === 4 && role === "architect") || (step === 2 && role === "demander")) && (
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="??" value={form.wechat} onChange={(v) => update("wechat", v)} />
                <Field label="????" value={form.email} onChange={(v) => update("email", v)} />
                <Field label="??" value={form.phone} onChange={(v) => update("phone", v)} />
                {role === "architect" && <Field label="GitHub" value={form.github} onChange={(v) => update("github", v)} />}
              </div>
            )}
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-[var(--border)] pt-6">
            <button type="button" disabled={step === 0} onClick={() => setStep((s) => s - 1)} className="rounded-lg px-4 py-2 text-sm text-[var(--muted)] disabled:opacity-30 hover:text-white">
              ???
            </button>
            {step < steps.length - 1 ? (
              <LinearButton type="button" onClick={() => setStep((s) => s + 1)}>???</LinearButton>
            ) : (
              <LinearButton type="button" disabled={loading} onClick={() => void submit()}>
                {loading ? "???..." : role === "architect" ? "???????" : "???????"}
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
