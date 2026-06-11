import { AppShell } from "@/components/layout/app-shell";
import { MemberDetailView } from "@/components/members/member-detail-view";
import { AceternityBackground } from "@/components/ui/aceternity-background";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ id: string }> };

export default async function MemberPage({ params }: PageProps) {
  const { id } = await params;

  return (
    <>
      <AceternityBackground />
      <AppShell activeNav="providers" layout="focused">
        <MemberDetailView id={id} />
      </AppShell>
    </>
  );
}
