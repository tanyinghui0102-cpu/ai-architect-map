import { SiteHeader } from "@/components/layout/site-header";
import { HomeContent } from "@/components/members/home-content";
import { AnimatedGradientText } from "@/components/ui/animated-gradient-text";
import { AuroraBackground } from "@/components/ui/aurora-background";
import { getAllMembers, getMeetupStats } from "@/lib/members-store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const members = await getAllMembers();
  const stats = await getMeetupStats();

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      <AuroraBackground />
      <SiteHeader />

      <main className="mx-auto max-w-7xl px-4 pb-20 pt-12 sm:px-6">
        <section className="mb-14 text-center sm:text-left">
          <p className="mb-3 text-sm font-medium uppercase tracking-widest text-violet-400/80">
            AI Architect Community · Yiwu
          </p>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            <AnimatedGradientText>AI 架构师</AnimatedGradientText>
            <br />
            <span className="text-white">社交名片 · 能力地图</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-zinc-400 sm:mx-0 sm:text-lg">
            这里聚集了一批 AI 架构师、AI 产品经理、AI 工程师、企业 AI 落地顾问。
            你可以找到会做 RAG、AI Agent、企业知识库、AI 工作流等方向的实战型人才。
          </p>
        </section>

        <HomeContent initialMembers={members} initialStats={stats} />

        <footer className="mt-16 border-t border-white/10 pt-8 text-center text-sm text-zinc-600">
          <p>AI 架构师能力地图 · 公开页面 · 后续可扩展需求对接与案例展示</p>
        </footer>
      </main>
    </div>
  );
}
