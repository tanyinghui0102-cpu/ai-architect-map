import { AppShell } from "@/components/layout/app-shell";
import { EventsPageContent } from "@/components/events/events-page-content";
import { LinearBackground } from "@/components/ui/linear-background";
import { buildRecentItems } from "@/components/dashboard/dashboard-utils";
import { getAllDemands } from "@/lib/demands-store";
import { getAllMembers, getMeetupStats } from "@/lib/members-store";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const [members, stats, demands] = await Promise.all([
    getAllMembers(),
    getMeetupStats(),
    getAllDemands(),
  ]);

  return (
    <>
      <LinearBackground />
      <AppShell activeNav="events" recentItems={buildRecentItems(members, demands)}>
        <EventsPageContent initialMembers={members} initialStats={stats} />
      </AppShell>
    </>
  );
}
