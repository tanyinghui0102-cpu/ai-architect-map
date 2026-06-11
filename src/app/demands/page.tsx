import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { LinearBackground } from "@/components/ui/linear-background";
import { FadeInSection } from "@/components/ui/fade-in-section";
import { DemandsList } from "@/components/demands/demands-list";
import { buildRecentItems } from "@/components/dashboard/dashboard-utils";
import { getAllDemands } from "@/lib/demands-store";
import { getAllMembers } from "@/lib/members-store";

export const dynamic = "force-dynamic";

export default async function DemandsPage() {
  const [members, demands] = await Promise.all([getAllMembers(), getAllDemands()]);

  return (
    <>
      <LinearBackground />
      <AppShell activeNav="demands" recentItems={buildRecentItems(members, demands)}>
        <FadeInSection>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white">需求广场</h1>
              <p className="mt-2 text-sm text-[var(--muted)]">
                企业或个人发布 AI 项目需求，架构师可认领对接 · 数据云端持久化
              </p>
            </div>
            <Link
              href="/demands/new"
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm text-neutral-200 transition hover:border-zinc-600"
            >
              发布需求
            </Link>
          </div>
        </FadeInSection>

        <DemandsList initialDemands={demands} />
      </AppShell>
    </>
  );
}
