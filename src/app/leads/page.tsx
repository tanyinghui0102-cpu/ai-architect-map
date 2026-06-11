import { AppShell } from "@/components/layout/app-shell";
import { LinearBackground } from "@/components/ui/linear-background";
import { getAllMembers } from "@/lib/members-store";
import { buildRecentItems } from "@/components/dashboard/dashboard-utils";

export const dynamic = "force-dynamic";

export default async function LeadsPage() {
  const members = await getAllMembers();

  return (
    <>
      <LinearBackground />
      <AppShell activeNav="leads" recentItems={buildRecentItems(members)}>
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">线索中心</h1>
          <p className="mt-2 text-sm text-zinc-400">
            汇总潜在合作线索与对接意向，后续与需求广场联动。（即将开放）
          </p>
        </div>

        <div className="rounded-2xl border border-dashed border-white/15 py-16 text-center text-zinc-500">
          线索跟进、状态流转功能开发中
        </div>
      </AppShell>
    </>
  );
}
