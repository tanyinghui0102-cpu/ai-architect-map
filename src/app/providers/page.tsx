import { AppShell } from "@/components/layout/app-shell";
import { MemberGrid } from "@/components/members/member-grid";
import { LinearBackground } from "@/components/ui/linear-background";
import { FadeInSection } from "@/components/ui/fade-in-section";
import {
  getAllMembers,
  getUniqueLocations,
  getUniqueSkills,
} from "@/lib/members-store";
import { getAllDemands } from "@/lib/demands-store";
import { buildRecentItems } from "@/components/dashboard/dashboard-utils";

export const dynamic = "force-dynamic";

export default async function ProvidersPage() {
  const [members, demands] = await Promise.all([getAllMembers(), getAllDemands()]);
  const locations = getUniqueLocations(members);
  const skills = getUniqueSkills(members);

  return (
    <>
      <LinearBackground />
      <AppShell activeNav="providers" recentItems={buildRecentItems(members, demands)}>
        <FadeInSection>
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-white">供方广场</h1>
            <p className="mt-2 text-sm text-[var(--muted)]">
              浏览群内 AI 架构师名片，按城市与技能筛选找到合适搭档伙伴
            </p>
          </div>
        </FadeInSection>
        <MemberGrid members={members} locations={locations} skills={skills} />
      </AppShell>
    </>
  );
}
