import { AppShell } from "@/components/layout/app-shell";
import { ShowcaseDetailView } from "@/components/showcases/showcase-detail-view";
import { AceternityBackground } from "@/components/ui/aceternity-background";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ id: string }> };

export default async function ShowcaseDetailPage({ params }: PageProps) {
  const { id } = await params;

  return (
    <>
      <AceternityBackground />
      <AppShell activeNav="showcases" layout="focused">
        <ShowcaseDetailView id={id} />
      </AppShell>
    </>
  );
}
