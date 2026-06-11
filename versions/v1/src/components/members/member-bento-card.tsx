"use client";

import { motion } from "framer-motion";
import { MapPin, Building2 } from "lucide-react";
import { BentoCard } from "@/components/ui/bento-grid";
import { MeetupBadge } from "@/components/members/meetup-badge";
import type { Member } from "@/types/member";

function getInitials(name: string) {
  return name.slice(0, 1);
}

const avatarGradients = [
  "from-violet-500 to-purple-700",
  "from-fuchsia-500 to-pink-700",
  "from-cyan-500 to-blue-700",
  "from-emerald-500 to-teal-700",
  "from-amber-500 to-orange-700",
  "from-rose-500 to-red-700",
];

function getGradient(id: string) {
  const index = id.charCodeAt(0) % avatarGradients.length;
  return avatarGradients[index];
}

interface MemberBentoCardProps {
  member: Member;
  index?: number;
}

export function MemberBentoCard({ member, index = 0 }: MemberBentoCardProps) {
  const gradient = getGradient(member.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.05 }}
      className="h-full"
    >
      <BentoCard
        name={member.name}
        description={member.title}
        href={`/member/${member.id}`}
        cta="查看完整名片"
        background={
          <div
            className={`absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br ${gradient} opacity-20 blur-2xl`}
          />
        }
        icon={
          <div className="flex items-start justify-between gap-3">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${gradient} text-lg font-bold text-white shadow-lg`}
            >
              {getInitials(member.name)}
            </div>
            <MeetupBadge status={member.meetupStatus} />
          </div>
        }
        footer={
          <div className="space-y-3">
            <div className="flex flex-col gap-1 text-xs text-zinc-500">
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
                  className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-xs text-violet-200/90"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        }
      />
    </motion.div>
  );
}
