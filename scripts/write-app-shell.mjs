import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "src/components/layout/app-shell.tsx");

const content = `"use client";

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
  { key: "dialogue", label: "\\u5bf9\\u8bdd\\u5339\\u914d", href: "/", icon: MessageSquare },
  { key: "providers", label: "\\u4f9b\\u65b9\\u5e7f\\u573a", href: "/providers", icon: Users },
  { key: "demands", label: "\\u9700\\u6c42\\u5e7f\\u573a", href: "/demands", icon: FileText },
  { key: "showcases", label: "\\u9879\\u76ee\\u6848\\u4f8b\\u5e93", href: "/showcases", icon: Briefcase },
  { key: "events", label: "\\u6d3b\\u52a8\\u4e2d\\u5fc3", href: "/events", icon: CalendarDays },
  { key: "leads", label: "\\u7ebf\\u7d22\\u4e2d\\u5fc3", href: "/leads", icon: Link2 },
  { key: "profile", label: "\\u6211\\u7684\\u540d\\u7247", href: "/profile", icon: IdCard },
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
                <p className="text-sm font-semibold text-white">AI \\u67b6\\u6784\\u5e08\\u80fd\\u529b\\u5730\\u56fe</p>
                <p className="text-[11px] text-[var(--muted)]">\\u4e49\\u4e4c\\u4ea4\\u6d41\\u7fa4</p>
              </div>
            </Link>
            <Link href="/" className="text-sm text-[var(--muted)] transition hover:text-white">
              \\u8fd4\\u56de\\u9996\\u9875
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
            <span className="hidden text-sm font-semibold sm:inline">AI \\u67b6\\u6784\\u5e08\\u80fd\\u529b\\u5730\\u56fe</span>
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
              aria-label="\\u901a\\u77e5"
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
                \\u6700\\u8fd1\\u8bbf\\u95ee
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
            <p className="text-sm font-medium text-white">\\u5468\\u65e5\\u4e49\\u4e4c\\u4ea4\\u6d41\\u4f1a</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
              \\u67e5\\u770b\\u6d3b\\u52a8\\u8be6\\u60c5\\u3001\\u62a5\\u540d\\u4e0e\\u6210\\u5458\\u51fa\\u53d1\\u5730\\u5730\\u56fe
            </p>
            <Link
              href="/events"
              className="mt-3 inline-flex rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-[var(--foreground)] transition hover:border-zinc-600"
            >
              \\u524d\\u5f80\\u6d3b\\u52a8\\u4e2d\\u5fc3
            </Link>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 lg:px-6">{children}</main>
      </div>
    </div>
  );
}
`;

function decodeForFile(text) {
  return text.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) =>
    String.fromCharCode(parseInt(hex, 16)),
  );
}

fs.writeFileSync(out, decodeForFile(content), "utf8");
console.log("OK:", out);
