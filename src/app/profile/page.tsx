"use client";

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
                      <Link href={`/demands/${d.id}`} className="block rounded-lg border border-[var(--border)] px-3 py-2 text-sm text-zinc-200 hover:border-[var(--accent)]/40">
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
            <Link href={`/member/${member.id}`} className="block text-center text-sm text-[var(--accent)] hover:underline">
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
