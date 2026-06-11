"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { MeetupStatus } from "@/types/member";
import { cn } from "@/lib/utils";

const options: { value: MeetupStatus; label: string; desc: string }[] = [
  {
    value: "yes",
    label: "我愿意参加",
    desc: "确认出席周日义乌线下交流",
  },
  {
    value: "maybe",
    label: "我想了解但暂不确定",
    desc: "有兴趣，时间待确认",
  },
  {
    value: "no",
    label: "我暂时来不了",
    desc: "本次无法到场",
  },
];

interface MeetupStatusUpdaterProps {
  memberId: string;
  current: MeetupStatus;
}

export function MeetupStatusUpdater({
  memberId,
  current,
}: MeetupStatusUpdaterProps) {
  const router = useRouter();
  const [status, setStatus] = useState(current);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  async function update(next: MeetupStatus) {
    setLoading(true);
    setSaved(false);
    try {
      const res = await fetch(`/api/members/${memberId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ meetupStatus: next }),
      });
      if (!res.ok) throw new Error("更新失败");
      setStatus(next);
      setSaved(true);
      router.refresh();
    } catch {
      alert("更新失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          disabled={loading}
          onClick={() => update(opt.value)}
          className={cn(
            "flex w-full flex-col items-start rounded-2xl border px-4 py-3 text-left transition",
            status === opt.value
              ? "border-violet-500/50 bg-violet-500/10"
              : "border-white/10 bg-black/20 hover:border-white/20",
          )}
        >
          <span className="font-medium text-white">{opt.label}</span>
          <span className="text-sm text-zinc-500">{opt.desc}</span>
        </button>
      ))}
      {saved && (
        <p className="text-sm text-emerald-400">已更新，首页统计将同步刷新</p>
      )}
    </div>
  );
}
