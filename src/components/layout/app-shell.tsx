"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Brain,
  Briefcase,
  CalendarDays,
  FileText,
  IdCard,
  Link2,
  MessageSquare,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ProfileNavActions } from "@/components/layout/profile-nav-actions";

export type NavKey =
  | "dialogue"
  | "providers"
  | "demands"
  | "showcases"
  | "events"
  | "leads"
  | "profile";

export type AppShellLayout = "dashboard" | "focused";

const navItems: { key: NavKey; label: string; href: string; icon: typeof MessageSquare }[] = [
  { key: "dialogue", label: "对话匹配", href: "/", icon: MessageSquare },
  { key: "providers", label: "供方广场", href: "/providers", icon: Users },
  { key: "demands", label: "需求广场", href: "/demands", icon: FileText },
  { key: "showcases", label: "项目案例库", href: "/showcases", icon: Briefcase },
  { key: "events", label: "活动中心", href: "/events", icon: CalendarDays },
  { key: "leads", label: "线索中心", href: "/leads", icon: Link2 },
  { key: "profile", label: "我的名片", href: "/profile", icon: IdCard },
];

interface AppShellProps {
  children: React.ReactNode;
  activeNav?: NavKey;
  recentItems?: { id: string; label: string; href: string }[];
  layout?: AppShellLayout;
}

export function AppShell({
  children,
  activeNav = "dialogue",
  recentItems = [],
  layout = "dashboard",
}: AppShellProps) {
  const pathname = usePathname();
  const hideAuthActions = pathname === "/join" || pathname === "/login";
  const isFocused = layout === "focused";

  function isActive(key: NavKey, href: string) {
    if (activeNav) return activeNav === key;
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  if (isFocused) {
    return (
      <div className="relative min-h-screen bg-[var(--background)] text-white">
        <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--background)]/90 backdrop-blur-xl">
          <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4 sm:px-6">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)]">
                <Brain className="h-4 w-4 text-[var(--foreground)]" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">AI 架构师能力地图</p>
                <p className="text-[11px] text-[var(--muted)]">义乌交流群</p>
              </div>
            </Link>
            <Link href="/" className="text-sm text-[var(--muted)] transition hover:text-white">
              返回首页
            </Link>
          </div>
        </header>
        <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">{children}</main>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[var(--background)] text-white">
      <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--background)]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between gap-4 px-4 lg:px-6">
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)]">
              <Brain className="h-4 w-4 text-[var(--foreground)]" />
            </div>
            <span className="hidden text-sm font-semibold sm:inline">AI 架构师能力地图</span>
          </Link>

          <nav className="hidden flex-1 items-center justify-center gap-0.5 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className={cn(
                  "rounded-lg px-2.5 py-1.5 text-xs transition lg:px-3 lg:text-sm",
                  isActive(item.key, item.href)
                    ? "bg-[var(--surface)] text-white"
                    : "text-[var(--muted)] hover:bg-[var(--surface)] hover:text-white",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--surface)] hover:text-white"
              aria-label="通知"
            >
              <Bell className="h-4 w-4" />
            </button>
            {!hideAuthActions && <ProfileNavActions />}
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1400px]">
        <aside className="hidden w-56 shrink-0 border-r border-[var(--border)] p-4 lg:block">
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition",
                    isActive(item.key, item.href)
                      ? "bg-[var(--surface)] text-white"
                      : "text-[var(--muted)] hover:bg-[var(--surface)] hover:text-white",
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {recentItems.length > 0 && (
            <div className="mt-8">
              <p className="mb-2 px-3 text-xs font-medium uppercase tracking-wider text-[var(--muted)]">
                最近访问
              </p>
              <div className="space-y-1">
                {recentItems.slice(0, 4).map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    className="block truncate rounded-lg px-3 py-2 text-xs text-[var(--muted)] transition hover:bg-[var(--surface)] hover:text-white"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <p className="text-sm font-medium text-white">周日义乌交流会</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
              查看活动详情、报名与成员出发地地图
            </p>
            <Link
              href="/events"
              className="mt-3 inline-flex rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-[var(--foreground)] transition hover:border-zinc-600"
            >
              前往活动中心
            </Link>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 lg:px-6">{children}</main>
      </div>
    </div>
  );
}
