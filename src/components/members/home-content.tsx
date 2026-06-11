"use client";

import { useEffect, useMemo, useState } from "react";
import { MemberGrid } from "@/components/members/member-grid";
import { mergeMembers } from "@/lib/member-local-cache";
import type { Member } from "@/types/member";

interface HomeContentProps {
  initialMembers: Member[];
}

export function HomeContent({ initialMembers }: HomeContentProps) {
  const [members, setMembers] = useState(initialMembers);

  useEffect(() => {
    fetch("/api/members", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.members) return;
        setMembers(mergeMembers(data.members as Member[]));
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
    <section className="mb-14">
      <MemberGrid members={members} locations={locations} skills={skills} />
    </section>
  );
}
