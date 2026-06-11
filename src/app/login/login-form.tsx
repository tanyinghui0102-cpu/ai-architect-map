"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { LinearCard } from "@/components/ui/linear-card";
import { LinearButton } from "@/components/ui/linear-button";
import { cacheMemberLocally } from "@/lib/member-local-cache";
import { useAuth } from "@/hooks/use-auth";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setSession } = useAuth();
  const next = searchParams.get("next") || "/profile";
  const [loginEmail, setLoginEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ loginEmail, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "登录失败");
      if (data.member) cacheMemberLocally(data.member);
      setSession({ user: data.user, member: data.member ?? null });
      router.push(next);
    } catch (err) {
      alert(err instanceof Error ? err.message : "登录失败");
    } finally {
      setLoading(false);
    }
  }

  return (
    <LinearCard className="mx-auto max-w-md p-6">
      <form onSubmit={submit} className="space-y-4">
        <label className="block space-y-2">
          <span className="text-sm text-zinc-200">登录邮箱</span>
          <input
            type="email"
            required
            value={loginEmail}
            onChange={(e) => setLoginEmail(e.target.value)}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
          />
        </label>
        <label className="block space-y-2">
          <span className="text-sm text-zinc-200">密码</span>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
          />
        </label>
        <LinearButton type="submit" disabled={loading} className="w-full justify-center">
          {loading ? "登录中..." : "登录"}
        </LinearButton>
      </form>
      <p className="mt-6 text-center text-sm text-[var(--muted)]">
        还没有账号？{" "}
        <Link href="/join" className="text-[var(--accent)] hover:underline">
          注册账号
        </Link>
      </p>
    </LinearCard>
  );
}
