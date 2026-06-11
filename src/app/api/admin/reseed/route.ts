import { NextResponse } from "next/server";
import { put, list } from "@vercel/blob";
import { useBlobStorage } from "@/lib/blob-json-store";
import { seedMembers } from "@/data/seed-members";
import { seedDemands } from "@/data/seed-demands";
import { seedShowcases } from "@/data/seed-showcases";
import type { Member } from "@/types/member";

function authorized(request: Request) {
  const secret = process.env.RESEED_SECRET || process.env.SESSION_SECRET;
  if (!secret) return false;
  const header = request.headers.get("authorization");
  return header === `Bearer ${secret}`;
}

function hasCorruptedText(value: string) {
  return /\?{3,}/.test(value) || value === "?";
}

function memberCorrupted(member: Member) {
  return (
    hasCorruptedText(member.name) ||
    hasCorruptedText(member.title) ||
    hasCorruptedText(member.org)
  );
}

async function loadJson<T>(prefix: string): Promise<T[]> {
  const { blobs } = await list({ prefix, limit: 1 });
  const blob = blobs[0];
  if (!blob?.url) return [];
  const res = await fetch(blob.url, { cache: "no-store" });
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

async function saveJson(path: string, data: unknown, access: "public" | "private" = "public") {
  await put(path, JSON.stringify(data, null, 2), {
    access,
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
  });
}

export async function POST(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }

  if (!useBlobStorage()) {
    return NextResponse.json({ error: "未配置 Blob 存储" }, { status: 500 });
  }

  try {
    const existingMembers = await loadJson<Member>("data/members");
    const seedIds = new Set(seedMembers.map((m) => m.id));
    const keptUserMembers = existingMembers.filter(
      (m) => !seedIds.has(m.id) && m.ownerId && !memberCorrupted(m),
    );
    const mergedMembers = [...seedMembers, ...keptUserMembers];
    await saveJson("data/members.json", mergedMembers);

    const existingDemands = await loadJson<{ id: string; ownerId?: string }>("data/demands");
    const seedDemandIds = new Set(seedDemands.map((d) => d.id));
    const keptDemands = existingDemands.filter((d) => !seedDemandIds.has(d.id) && d.ownerId);
    await saveJson("data/demands.json", [...seedDemands, ...keptDemands]);

    const existingShowcases = await loadJson<{ id: string }>("data/showcases");
    const seedShowcaseIds = new Set(seedShowcases.map((s) => s.id));
    const keptShowcases = existingShowcases.filter((s) => !seedShowcaseIds.has(s.id));
    await saveJson("data/showcases.json", [...seedShowcases, ...keptShowcases]);

    return NextResponse.json({
      ok: true,
      members: mergedMembers.length,
      demands: seedDemands.length + keptDemands.length,
      showcases: seedShowcases.length + keptShowcases.length,
      removedCorruptedMembers: existingMembers.filter(
        (m) => !seedIds.has(m.id) && memberCorrupted(m),
      ).length,
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "同步失败" },
      { status: 500 },
    );
  }
}
