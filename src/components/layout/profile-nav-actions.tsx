"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { LinearButton } from "@/components/ui/linear-button";

export function ProfileNavActions() {
  const { user, loading, logout } = useAuth();

  if (loading) {
    return <span className="text-xs text-[var(--muted)]">...</span>;
  }

  if (user) {
    const isDemander = user.role === "demander";
    return (
      <div className="flex items-center gap-2">
        <Link href="/profile">
          <LinearButton className="px-4 py-1.5 text-xs">
            {isDemander ? "我的账号" : "我的名片"}
          </LinearButton>
        </Link>
        {isDemander && (
          <Link href="/demands/new" className="hidden text-xs text-[var(--accent)] hover:underline sm:inline">
            发布需求
          </Link>
        )}
        {!isDemander && user.memberId && (
          <Link href="/profile/edit" className="hidden text-xs text-[var(--muted)] hover:text-white sm:inline">
            编辑
          </Link>
        )}
        <button
          type="button"
          onClick={() => void logout().then(() => window.location.reload())}
          className="hidden text-xs text-[var(--muted)] hover:text-white sm:inline"
        >
          退出
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link href="/login" className="text-xs text-[var(--muted)] hover:text-white">
        登录
      </Link>
      <Link href="/join">
        <LinearButton className="px-4 py-1.5 text-xs">注册</LinearButton>
      </Link>
    </div>
  );
}
