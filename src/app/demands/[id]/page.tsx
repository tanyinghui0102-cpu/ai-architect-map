import { AppShell } from "@/components/layout/app-shell";
import { DemandDetailView } from "@/components/demands/demand-detail-view";
import { AceternityBackground } from "@/components/ui/aceternity-background";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ id: string }> };

export default async function DemandDetailPage({ params }: PageProps) {
  const { id } = await params;

  return (
    <>
      <AceternityBackground />
      <AppShell activeNav="demands" layout="focused">
        <DemandDetailView id={id} />
      </AppShell>
    </>
  );
}
