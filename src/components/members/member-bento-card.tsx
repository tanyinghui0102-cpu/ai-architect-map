"use client";

import { motion } from "framer-motion";
import { MapPin, Building2 } from "lucide-react";
import { BentoCard } from "@/components/ui/bento-grid";
import { TiltCard } from "@/components/ui/tilt-card";
import type { Member } from "@/types/member";

interface MemberBentoCardProps {
  member: Member;
  index?: number;
}

export function MemberBentoCard({ member, index = 0 }: MemberBentoCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.05 }}
      className="h-full"
    >
      <TiltCard className="h-full">
        <BentoCard
          name={member.name}
          description={member.title}
          href={`/member/${member.id}`}
          cta="查看完整名片"
          background={
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[var(--accent)]/10 blur-2xl" />
          }
          footer={
            <div className="space-y-3">
              <div className="flex flex-col gap-1 text-xs text-[var(--muted)]">
                <span className="inline-flex items-center gap-1 truncate">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  {member.location}
                </span>
                <span className="inline-flex items-center gap-1 truncate">
                  <Building2 className="h-3.5 w-3.5 shrink-0" />
                  {member.org}
                </span>
              </div>
              <div className="flex h-[52px] flex-wrap content-start gap-1.5 overflow-hidden">
                {member.skills.slice(0, 4).map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md border border-[var(--border)] px-2 py-0.5 text-xs text-[var(--muted)]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          }
        />
      </TiltCard>
    </motion.div>
  );
}
