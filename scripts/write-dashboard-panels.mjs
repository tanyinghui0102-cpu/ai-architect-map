import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "src/components/dashboard/dashboard-panels.tsx");

const content = `import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LinearCard } from "@/components/ui/linear-card";
import { FloatingIcons } from "@/components/ui/floating-icons";
import { FadeInSection } from "@/components/ui/fade-in-section";
import type { Demand } from "@/types/demand";
import type { Member } from "@/types/member";

function matchScore(id: string) {
  return 85 + (id.charCodeAt(0) % 14);
}

export function ProviderRecommendList({ members }: { members: Member[] }) {
  return (
    <FadeInSection>
      <LinearCard className="relative p-4">
        <FloatingIcons />
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">\u63a8\u8350\u6280\u672f\u4f9b\u65b9</h2>
          <Link href="/providers" className="text-xs text-[var(--muted)] hover:text-white">
            \u67e5\u770b\u5168\u90e8
          </Link>
        </div>

        <div className="space-y-3">
          {members.slice(0, 4).map((member) => (
            <Link
              key={member.id}
              href={\`/member/\${member.id}\`}
              className="block rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 transition hover:border-zinc-600"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-white">{member.name}</p>
                  <p className="text-xs text-[var(--muted)]">
                    {member.location} \u00b7 {member.org}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--muted)]">
                    {member.title}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-400">
                  \u5339\u914d {matchScore(member.id)}%
                </span>
              </div>
            </Link>
          ))}
        </div>
      </LinearCard>
    </FadeInSection>
  );
}

export function DemandCardList({ demands }: { demands: Demand[] }) {
  const statusLabel = {
    open: "\u5f00\u653e\u4e2d",
    matching: "\u5bf9\u63a5\u4e2d",
    closed: "\u5df2\u5173\u95ed",
  };

  const statusStyle = {
    open: "bg-emerald-500/10 text-emerald-400",
    matching: "bg-amber-500/10 text-amber-400",
    closed: "bg-zinc-500/10 text-zinc-400",
  };

  return (
    <FadeInSection delay={0.05}>
      <LinearCard className="relative p-4">
        <FloatingIcons />
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">\u6700\u65b0\u9700\u6c42\u52a8\u6001</h2>
          <Link href="/demands" className="text-xs text-[var(--muted)] hover:text-white">
            \u67e5\u770b\u5168\u90e8
          </Link>
        </div>

        <div className="space-y-3">
          {demands.slice(0, 4).map((demand) => (
            <Link
              key={demand.id}
              href={\`/demands/\${demand.id}\`}
              className="block rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 transition hover:border-zinc-600"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-medium text-white">{demand.title}</p>
                <span
                  className={\`shrink-0 rounded-full px-2 py-0.5 text-[10px] \${statusStyle[demand.status]}\`}
                >
                  {statusLabel[demand.status]}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[var(--muted)]">
                <span>{demand.location}</span>
                <span>\u9884\u7b97 {demand.budget}</span>
              </div>
            </Link>
          ))}
        </div>
      </LinearCard>
    </FadeInSection>
  );
}

export function MatchInsightPanel({
  reasons,
  risks,
}: {
  reasons: string[];
  risks: string[];
}) {
  return (
    <FadeInSection delay={0.1}>
      <div className="space-y-4">
        <LinearCard className="p-4">
          <h2 className="mb-3 text-sm font-semibold text-white">\u5339\u914d\u7406\u7531\u793a\u4f8b</h2>
          <ul className="space-y-2">
            {reasons.map((reason) => (
              <li key={reason} className="flex items-start gap-2 text-xs text-[var(--muted)]">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                {reason}
              </li>
            ))}
          </ul>
        </LinearCard>

        <LinearCard className="p-4">
          <h2 className="mb-3 text-sm font-semibold text-white">\u98ce\u9669\u63d0\u793a\u793a\u4f8b</h2>
          <ul className="space-y-2">
            {risks.map((risk) => (
              <li key={risk} className="flex items-start gap-2 text-xs text-[var(--muted)]">
                <span className="mt-0.5 shrink-0 text-amber-400">!</span>
                {risk}
              </li>
            ))}
          </ul>
        </LinearCard>

        <LinearCard className="p-4">
          <h2 className="text-sm font-semibold text-white">\u5468\u65e5\u4e49\u4e4c\u4ea4\u6d41\u4f1a</h2>
          <p className="mt-2 text-xs text-[var(--muted)]">
            \u67e5\u770b\u6d3b\u52a8\u8be6\u60c5\u3001\u62a5\u540d\u610f\u5411\u4e0e\u6210\u5458\u51fa\u53d1\u5730\u5730\u56fe
          </p>
          <Link
            href="/events"
            className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:opacity-80"
          >
            \u524d\u5f80\u6d3b\u52a8\u4e2d\u5fc3
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </LinearCard>
      </div>
    </FadeInSection>
  );
}

export function HotTagsSection({ tags }: { tags: string[] }) {
  return (
    <FadeInSection delay={0.15}>
      <LinearCard className="mt-8 p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">\u70ed\u95e8\u80fd\u529b\u6807\u7b7e</h2>
          <Link href="/providers" className="text-xs text-[var(--muted)] hover:text-white">
            \u66f4\u591a\u6807\u7b7e
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <Link
              key={tag}
              href={\`/providers?skill=\${encodeURIComponent(tag)}\`}
              className="rounded-full border border-[var(--border)] px-3 py-1 text-xs text-[var(--muted)] transition hover:border-zinc-600 hover:text-white"
            >
              {tag}
            </Link>
          ))}
        </div>
      </LinearCard>
    </FadeInSection>
  );
}
`;

// Decode \u escapes in JS string literals only - the template has them as literal backslash-u in output
function decodeForFile(text) {
  return text.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) =>
    String.fromCharCode(parseInt(hex, 16)),
  );
}

fs.writeFileSync(out, decodeForFile(content), "utf8");
console.log("OK:", out);
