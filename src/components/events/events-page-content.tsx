"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";
import { LinearCard } from "@/components/ui/linear-card";
import { FadeInSection } from "@/components/ui/fade-in-section";
import { MeetupBanner } from "@/components/members/meetup-banner";
import { MeetupRegistration } from "@/components/events/meetup-registration";
import { yiwuMeetupEvent } from "@/data/event-yiwu";
import type { MeetupStats, Member } from "@/types/member";
import { useState } from "react";

const EventsMemberMap = dynamic(
  () => import("@/components/events/events-member-map").then((m) => m.EventsMemberMap),
  { ssr: false, loading: () => <div className="h-[420px] animate-pulse rounded-xl bg-[var(--surface)]" /> },
);

const statusLabel = {
  yes: "愿意参加",
  maybe: "暂不确定",
  no: "暂时来不了",
} as const;

interface EventsPageContentProps {
  initialMembers: Member[];
  initialStats: MeetupStats;
}

export function EventsPageContent({ initialMembers, initialStats }: EventsPageContentProps) {
  const [members, setMembers] = useState(initialMembers);
  const [stats, setStats] = useState(initialStats);

  function refreshFromMember(updated: Member) {
    setMembers((prev) => {
      const merged = prev.map((m) => (m.id === updated.id ? updated : m));
      const next = { yes: 0, maybe: 0, no: 0, total: merged.length };
      merged.forEach((m) => {
        next[m.meetupStatus]++;
      });
      setStats(next);
      return merged;
    });
  }

  const registered = members.filter((m) => m.meetupUpdatedAt || m.meetupOriginCity);

  return (
    <div className="space-y-8">
      <FadeInSection>
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-[var(--muted)]">Events</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {yiwuMeetupEvent.title}
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            线下交流会报名、出发地地图与活动信息
          </p>
        </div>
      </FadeInSection>

      <FadeInSection delay={0.05}>
        <LinearCard className="p-6">
          <div className="flex flex-wrap gap-6">
            <div className="flex items-start gap-3">
              <CalendarDays className="mt-0.5 h-5 w-5 text-[var(--accent)]" />
              <div>
                <p className="text-sm font-medium text-white">
                  {yiwuMeetupEvent.date} · {yiwuMeetupEvent.time}
                </p>
                <p className="mt-1 text-sm text-[var(--muted)]">{yiwuMeetupEvent.venue}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 text-[var(--accent)]" />
              <div>
                <p className="text-sm font-medium text-white">议程</p>
                <ul className="mt-1 space-y-0.5 text-sm text-[var(--muted)]">
                  {yiwuMeetupEvent.agenda.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          <ul className="mt-4 space-y-1 border-t border-[var(--border)] pt-4 text-xs text-[var(--muted)]">
            {yiwuMeetupEvent.notes.map((n) => (
              <li key={n}>· {n}</li>
            ))}
          </ul>
        </LinearCard>
      </FadeInSection>

      <FadeInSection delay={0.1}>
        <MeetupBanner stats={stats} />
      </FadeInSection>

      <FadeInSection delay={0.15}>
        <MeetupRegistration onUpdated={refreshFromMember} />
      </FadeInSection>

      <FadeInSection delay={0.2}>
        <LinearCard className="p-6">
          <h2 className="text-lg font-semibold text-white">成员出发地分布</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            已填写坐标的成员将在地图上标注（颜色代表参加意向）
          </p>
          <div className="mt-4">
            <EventsMemberMap members={members} />
          </div>
        </LinearCard>
      </FadeInSection>

      {registered.length > 0 && (
        <FadeInSection delay={0.25}>
          <LinearCard className="p-6">
            <h2 className="text-lg font-semibold text-white">已报名成员</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                    <th className="pb-2 pr-4 font-medium">姓名</th>
                    <th className="pb-2 pr-4 font-medium">出发地</th>
                    <th className="pb-2 pr-4 font-medium">状态</th>
                    <th className="pb-2 font-medium">名片</th>
                  </tr>
                </thead>
                <tbody>
                  {registered.map((m) => (
                    <tr key={m.id} className="border-b border-[var(--border)]/50">
                      <td className="py-2.5 pr-4 text-white">{m.name}</td>
                      <td className="py-2.5 pr-4 text-[var(--muted)]">
                        {m.meetupOriginCity || "—"}
                      </td>
                      <td className="py-2.5 pr-4 text-[var(--muted)]">
                        {statusLabel[m.meetupStatus]}
                      </td>
                      <td className="py-2.5">
                        <Link href={`/member/${m.id}`} className="text-[var(--accent)] hover:underline">
                          查看
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </LinearCard>
        </FadeInSection>
      )}
    </div>
  );
}
