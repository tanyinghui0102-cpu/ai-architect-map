import { SiteHeader } from "@/components/layout/site-header";
import { MemberDetailView } from "@/components/members/member-detail-view";
import { AuroraBackground } from "@/components/ui/aurora-background";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ id: string }> };

export default async function MemberPage({ params }: PageProps) {
  const { id } = await params;

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      <AuroraBackground />
      <SiteHeader />

      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <MemberDetailView id={id} />
      </main>
    </div>
  );
}
