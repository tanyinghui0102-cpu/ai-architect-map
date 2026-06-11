"use client";

import { useEffect, useState } from "react";
import { DialogueHero } from "@/components/dashboard/dialogue-hero";
import {
  DemandCardList,
  HotTagsSection,
  MatchInsightPanel,
  ProviderRecommendList,
} from "@/components/dashboard/dashboard-panels";
import {
  hotTags,
  matchReasons,
  riskWarnings,
} from "@/data/seed-demands";
import { mergeDemands } from "@/lib/demand-local-cache";
import { mergeMembers } from "@/lib/member-local-cache";
import type { Demand } from "@/types/demand";
import type { Member } from "@/types/member";

interface DashboardHomeProps {
  initialMembers: Member[];
  initialDemands: Demand[];
}

export function DashboardHome({ initialMembers, initialDemands }: DashboardHomeProps) {
  const [members, setMembers] = useState(initialMembers);
  const [demands, setDemands] = useState(initialDemands);

  useEffect(() => {
    fetch("/api/members", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.members) return;
        setMembers(mergeMembers(data.members as Member[]));
      })
      .catch(() => setMembers(mergeMembers(initialMembers)));
  }, [initialMembers]);

  useEffect(() => {
    fetch("/api/demands", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.demands) return;
        setDemands(mergeDemands(data.demands as Demand[]));
      })
      .catch(() => setDemands(mergeDemands(initialDemands)));
  }, [initialDemands]);

  return (
    <>
      <DialogueHero />

      <div className="grid gap-4 xl:grid-cols-3">
        <ProviderRecommendList members={members} />
        <DemandCardList demands={demands} />
        <MatchInsightPanel reasons={matchReasons} risks={riskWarnings} />
      </div>

      <HotTagsSection tags={hotTags} />
    </>
  );
}
