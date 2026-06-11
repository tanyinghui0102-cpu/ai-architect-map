import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const target = path.join(__dirname, "../src/components/events/meetup-registration.tsx");

const content = `"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Loader2, MapPin } from "lucide-react";
import { LinearCard } from "@/components/ui/linear-card";
import { LinearButton } from "@/components/ui/linear-button";
import { useAuth } from "@/hooks/use-auth";
import { geocodeCity } from "@/lib/geocode";
import { cacheMemberLocally, readLocalMemberById } from "@/lib/member-local-cache";
import type { MeetupStatus, Member } from "@/types/member";
import { cn } from "@/lib/utils";
import { yiwuMeetupEvent } from "@/data/event-yiwu";

const MeetupMapPicker = dynamic(
  () => import("@/components/events/events-member-map").then((m) => m.MeetupMapPicker),
  { ssr: false, loading: () => <div className="h-[220px] animate-pulse rounded-lg bg-[var(--surface)]" /> },
);

const statusOptions: { value: MeetupStatus; label: string }[] = [
  { value: "yes", label: "我愿意参加" },
  { value: "maybe", label: "我想了解但暂不确定" },
  { value: "no", label: "我暂时来不了" },
];

interface MeetupRegistrationProps {
  onUpdated?: (member: Member) => void;
}

export function MeetupRegistration({ onUpdated }: MeetupRegistrationProps) {
  const { user, member: authMember, loading: authLoading } = useAuth();
  const [memberId, setMemberId] = useState<string | null>(null);
  const [memberName, setMemberName] = useState<string | null>(null);
  const [status, setStatus] = useState<MeetupStatus>("maybe");
  const [originCity, setOriginCity] = useState("");
  const [lat, setLat] = useState(yiwuMeetupEvent.venueLat);
  const [lng, setLng] = useState(yiwuMeetupEvent.venueLng);
  const [hasCoords, setHasCoords] = useState(false);
  const [geocoding, setGeocoding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const loadMember = useCallback(async (id: string) => {
    let member: Member | undefined = readLocalMemberById(id);
    if (!member) {
      try {
        const res = await fetch(\`/api/members/\${id}\`, { cache: "no-store" });
        if (res.ok) {
          const data = (await res.json()) as { member: Member };
          member = data.member;
        }
      } catch {
        /* ignore */
      }
    }
    if (!member) {
      setMessage("未找到名片，请先在账号中心完善信息");
      return false;
    }
    setMemberId(id);
    setMemberName(member.name);
    setStatus(member.meetupStatus);
    setOriginCity(member.meetupOriginCity || member.location || "");
    if (member.meetupOriginLat != null && member.meetupOriginLng != null) {
      setLat(member.meetupOriginLat);
      setLng(member.meetupOriginLng);
      setHasCoords(true);
    }
    setMessage(null);
    return true;
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (user?.memberId) {
      void loadMember(user.memberId);
    }
  }, [authLoading, user?.memberId, loadMember]);

  async function handleGeocode() {
    if (!originCity.trim()) {
      setMessage("请先输入出发城市");
      return;
    }
    setGeocoding(true);
    setMessage(null);
    try {
      const result = await geocodeCity(originCity);
      if (!result) {
        setMessage("未能定位该城市，请尝试更标准的城市名或在地图上点击选点");
        return;
      }
      setLat(result.lat);
      setLng(result.lng);
      setOriginCity(result.label);
      setHasCoords(true);
    } finally {
      setGeocoding(false);
    }
  }

  async function submit() {
    if (!user) {
      setMessage("请先登录后再报名");
      return;
    }
    if (!memberId) {
      setMessage("请先关联你的名片");
      return;
    }
    if (!hasCoords) {
      setMessage("请定位出发地或在地图上选点");
      return;
    }

    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch(\`/api/members/\${memberId}\`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          meetupStatus: status,
          meetupOriginCity: originCity,
          meetupOriginLat: lat,
          meetupOriginLng: lng,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "保存失败");
      cacheMemberLocally(data.member);
      setMessage("已保存活动报名信息");
      onUpdated?.(data.member);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "保存失败");
    } finally {
      setSaving(false);
    }
  }

  return (
    <LinearCard className="p-6">
      <h2 className="text-lg font-semibold text-white">我的活动报名</h2>
      <p className="mt-1 text-sm text-[var(--muted)]">
        登录后自动关联你的名片，填写「来不来」与出发地，坐标将显示在下方成员分布地图
      </p>

      <div className="mt-5 space-y-4">
        {authLoading ? (
          <p className="text-sm text-[var(--muted)]">正在加载账号...</p>
        ) : !user ? (
          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
            <p className="text-sm text-[var(--muted)]">活动报名需先登录，系统会自动关联你的名片。</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <Link href="/login" className="text-sm text-[var(--accent)] hover:underline">
                登录
              </Link>
              <Link href="/join" className="text-sm text-[var(--accent)] hover:underline">
                注册账号
              </Link>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
            <p className="text-xs text-[var(--muted)]">已登录 · {user.loginEmail}</p>
            <p className="mt-1 text-sm text-emerald-400/90">
              已关联名片：{memberName ?? authMember?.name ?? "加载中..."}
            </p>
            <Link href="/profile/edit" className="mt-2 inline-block text-xs text-[var(--accent)] hover:underline">
              编辑名片信息
            </Link>
          </div>
        )}

        <div>
          <p className="text-sm text-[var(--muted)]">你来不来？</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {statusOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                disabled={!user}
                onClick={() => setStatus(opt.value)}
                className={cn(
                  "rounded-lg border px-3 py-2.5 text-left text-sm transition",
                  status === opt.value
                    ? "border-[var(--accent)] bg-[var(--accent)]/10 text-white"
                    : "border-[var(--border)] text-[var(--muted)] hover:border-zinc-600",
                  !user && "cursor-not-allowed opacity-50",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm text-[var(--muted)]">从哪个地方来？</label>
          <div className="mt-2 flex gap-2">
            <input
              value={originCity}
              disabled={!user}
              onChange={(e) => setOriginCity(e.target.value)}
              placeholder="如：杭州、深圳"
              className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-white focus:border-[var(--accent)] focus:outline-none disabled:opacity-50"
            />
            <LinearButton
              type="button"
              variant="ghost"
              disabled={geocoding || !user}
              onClick={() => void handleGeocode()}
            >
              {geocoding ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
              定位
            </LinearButton>
          </div>
        </div>

        {hasCoords && user && (
          <div>
            <p className="mb-2 text-xs text-[var(--muted)]">
              拖动标记或点击地图微调位置
            </p>
            <MeetupMapPicker
              lat={lat}
              lng={lng}
              onChange={(a, b) => {
                setLat(a);
                setLng(b);
                setHasCoords(true);
              }}
            />
          </div>
        )}

        {message && (
          <p
            className={cn(
              "text-sm",
              message.includes("已保存") ? "text-emerald-400" : "text-amber-400",
            )}
          >
            {message}
          </p>
        )}

        <LinearButton type="button" disabled={saving || !user} onClick={() => void submit()}>
          {saving ? "保存中…" : "保存报名信息"}
        </LinearButton>
      </div>
    </LinearCard>
  );
}
`;

fs.writeFileSync(target, content, "utf8");
console.log("Wrote", target);
