import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { LinearBackground } from "@/components/ui/linear-background";
import { FadeInSection } from "@/components/ui/fade-in-section";
import { ShowcasesList } from "@/components/showcases/showcases-list";
import { buildRecentItems } from "@/components/dashboard/dashboard-utils";
import { getAllDemands } from "@/lib/demands-store";
import { getAllMembers } from "@/lib/members-store";
import { getAllShowcases } from "@/lib/showcases-store";

export const dynamic = "force-dynamic";

export default async function ShowcasesPage() {
  const [members, demands, showcases] = await Promise.all([
    getAllMembers(),
    getAllDemands(),
    getAllShowcases(),
  ]);

  return (
    <>
      <LinearBackground />
      <AppShell activeNav="showcases" recentItems={buildRecentItems(members, demands)}>
        <FadeInSection>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white">项目案例库</h1>
              <p className="mt-2 text-sm text-[var(--muted)]">
                群内成员的 AI 落地案例与交付成果 · 数据云端持久化
              </p>
            </div>
            <Link
              href="/showcases/new"
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm text-neutral-200 transition hover:border-zinc-600"
            >
              上传案例
            </Link>
          </div>
        </FadeInSection>

        <ShowcasesList initialShowcases={showcases} members={members} />
      </AppShell>
    </>
  );
}
