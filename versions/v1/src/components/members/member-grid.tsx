"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { MemberBentoCard } from "@/components/members/member-bento-card";
import { BentoGrid } from "@/components/ui/bento-grid";
import type { Member } from "@/types/member";

interface MemberGridProps {
  members: Member[];
  locations: string[];
  skills: string[];
}

export function MemberGrid({ members, locations, skills }: MemberGridProps) {
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [skill, setSkill] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      if (location && m.location !== location) return false;
      if (skill && !m.skills.includes(skill)) return false;
      if (!q) return true;
      const haystack = [
        m.name,
        m.title,
        m.org,
        m.research,
        m.advantages,
        m.needs,
        ...m.skills,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [members, search, location, skill]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-md sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            placeholder="搜索姓名、技能、方向..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-zinc-500 focus:border-violet-500/50 focus:outline-none focus:ring-1 focus:ring-violet-500/30"
          />
        </div>
        <select
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white focus:border-violet-500/50 focus:outline-none"
        >
          <option value="">全部城市</option>
          {locations.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
        <select
          value={skill}
          onChange={(e) => setSkill(e.target.value)}
          className="rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white focus:border-violet-500/50 focus:outline-none"
        >
          <option value="">全部技能</option>
          {skills.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 py-16 text-center text-zinc-500">
          暂无匹配成员，试试调整筛选条件
        </div>
      ) : (
        <BentoGrid>
          {filtered.map((member, i) => (
            <MemberBentoCard key={member.id} member={member} index={i} />
          ))}
        </BentoGrid>
      )}
    </div>
  );
}
