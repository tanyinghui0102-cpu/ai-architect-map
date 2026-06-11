import { AppShell } from "@/components/layout/app-shell";
import { DashboardHome } from "@/components/dashboard/dashboard-home";
import { buildRecentItems } from "@/components/dashboard/dashboard-utils";
import { LinearBackground } from "@/components/ui/linear-background";
import { getAllDemands } from "@/lib/demands-store";
import { getAllMembers } from "@/lib/members-store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [members, demands] = await Promise.all([getAllMembers(), getAllDemands()]);

  return (
    <>
      <LinearBackground />
      <AppShell activeNav="dialogue" recentItems={buildRecentItems(members, demands)}>
        <DashboardHome initialMembers={members} initialDemands={demands} />
      </AppShell>
    </>
  );
}
