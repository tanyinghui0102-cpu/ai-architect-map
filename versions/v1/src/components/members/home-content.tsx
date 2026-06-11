"use client";

import { useEffect, useMemo, useState } from "react";
import { MeetupBanner } from "@/components/members/meetup-banner";
import { MemberGrid } from "@/components/members/member-grid";
import { mergeMembers } from "@/lib/member-local-cache";
import type { MeetupStats, Member } from "@/types/member";

interface HomeContentProps {
  initialMembers: Member[];
  initialStats: MeetupStats;
}

export function HomeContent({ initialMembers, initialStats }: HomeContentProps) {
  const [members, setMembers] = useState(initialMembers);
  const [stats, setStats] = useState(initialStats);

  useEffect(() => {
    fetch("/api/members", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.members) return;
        const merged = mergeMembers(data.members as Member[]);
        setMembers(merged);
        if (data.stats) setStats(data.stats as MeetupStats);
      })
      .catch(() => {
        setMembers(mergeMembers(initialMembers));
      });
  }, [initialMembers]);

  const locations = useMemo(
    () => Array.from(new Set(members.map((m) => m.location).filter(Boolean))).sort(),
    [members],
  );

  const skills = useMemo(() => {
    const set = new Set<string>();
    members.forEach((m) => m.skills.forEach((s) => set.add(s)));
    return Array.from(set).sort();
  }, [members]);

  return (
    <>
      <section className="mb-14">
        <MemberGrid members={members} locations={locations} skills={skills} />
      </section>
      <MeetupBanner stats={stats} />
    </>
  );
}
