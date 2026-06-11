"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Loader2, Mail, MessageCircle, Phone } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { MeetupBadge } from "@/components/members/meetup-badge";
import { MeetupStatusUpdater } from "@/components/members/meetup-status-updater";
import { AuroraBackground } from "@/components/ui/aurora-background";
import { readLocalMemberById } from "@/lib/member-local-cache";
import type { Member } from "@/types/member";

export function MemberDetailView({ id }: { id: string }) {
  const [member, setMember] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setNotFound(false);

      try {
        const res = await fetch(`/api/members/${id}`, { cache: "no-store" });
        if (res.ok) {
          const data = (await res.json()) as { member: Member };
          if (!cancelled) setMember(data.member);
          return;
        }
      } catch {
        // fall through to local cache
      }

      const cached = readLocalMemberById(id);
      if (!cancelled) {
        if (cached) {
          setMember(cached);
        } else {
          setNotFound(true);
        }
      }
    }

    load().finally(() => {
      if (!cancelled) setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-zinc-400">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        加载名片中...
      </div>
    );
  }

  if (notFound || !member) {
    return (
      <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-10 text-center">
        <h1 className="text-2xl font-semibold text-white">未找到该名片</h1>
        <p className="mt-3 text-sm text-zinc-400">
          可能是数据尚未同步，或链接已失效。请返回首页重新提交。
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-full bg-white px-5 py-2 text-sm font-medium text-black"
        >
          返回首页
        </Link>
      </div>
    );
  }

  return (
    <>
      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        返回能力地图
      </Link>

      <article className="space-y-8">
        <header className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-3">
              <h1 className="text-3xl font-bold tracking-tight">{member.name}</h1>
              <p className="text-lg text-violet-200/90">{member.title}</p>
              <div className="flex flex-wrap gap-2 text-sm text-zinc-400">
                <span>{member.location}</span>
                <span>·</span>
                <span>{member.org}</span>
                <span>·</span>
                <span>{member.research}</span>
              </div>
            </div>
            <MeetupBadge status={member.meetupStatus} />
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {member.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-lg border border-violet-500/20 bg-violet-500/10 px-3 py-1 text-sm text-violet-200"
              >
                {skill}
              </span>
            ))}
          </div>
        </header>

        <Section title="我会做什么 / 我的优势">
          <p className="leading-relaxed text-zinc-300">{member.advantages || "暂未填写"}</p>
        </Section>

        <Section title="AI 项目 / 落地案例">
          {member.projects.length === 0 ? (
            <p className="text-zinc-500">暂未填写</p>
          ) : (
            <ul className="space-y-4">
              {member.projects.map((project) => (
                <li
                  key={project.name}
                  className="rounded-2xl border border-white/10 bg-black/20 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-semibold text-white">{project.name}</h3>
                    {project.link && (
                      <a
                        href={project.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-violet-400 hover:text-violet-300"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">{project.desc}</p>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="我想链接的资源 / 当前需求">
          <p className="leading-relaxed text-zinc-300">{member.needs || "暂未填写"}</p>
        </Section>

        <Section title="联系方式">
          <div className="grid gap-3 sm:grid-cols-2">
            {member.contact.wechat && (
              <ContactItem icon={MessageCircle} label="微信" value={member.contact.wechat} />
            )}
            {member.contact.email && (
              <ContactItem icon={Mail} label="邮箱" value={member.contact.email} />
            )}
            {member.contact.phone && (
              <ContactItem icon={Phone} label="手机" value={member.contact.phone} />
            )}
            {member.contact.github && (
              <ContactItem icon={ExternalLink} label="GitHub" value={member.contact.github} />
            )}
            {!member.contact.wechat &&
              !member.contact.email &&
              !member.contact.phone &&
              !member.contact.github && (
                <p className="text-zinc-500">暂未填写公开联系方式</p>
              )}
          </div>
        </Section>

        <Section title="周日义乌交流会">
          <MeetupStatusUpdater memberId={member.id} current={member.meetupStatus} />
        </Section>
      </article>
    </>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.02] p-6 backdrop-blur-sm">
      <h2 className="mb-4 text-lg font-semibold text-white">{title}</h2>
      {children}
    </section>
  );
}

function ContactItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-4 py-3">
      <Icon className="h-4 w-4 shrink-0 text-violet-400" />
      <div>
        <p className="text-xs text-zinc-500">{label}</p>
        <p className="text-sm text-zinc-200">{value}</p>
      </div>
    </div>
  );
}
