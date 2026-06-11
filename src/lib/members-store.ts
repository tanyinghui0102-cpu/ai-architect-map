import { list, put } from "@vercel/blob";
import { seedMembers } from "@/data/seed-members";
import { useBlobStorage } from "@/lib/blob-json-store";
import { useFeishuStorage } from "@/lib/feishu/config";
import {
  createMemberInFeishu,
  loadAllMembersFromFeishu,
  updateMemberInFeishu,
} from "@/lib/feishu/repositories/members.repository";
import type {
  MeetupRegistrationData,
  MeetupStats,
  Member,
  MemberFormData,
} from "@/types/member";

const BLOB_PATH = "data/members.json";

let memoryCache: Member[] | null = null;

function getMemoryCache(): Member[] {
  if (!memoryCache) {
    memoryCache = structuredClone(seedMembers);
  }
  return memoryCache;
}

function setMemoryCache(members: Member[]) {
  memoryCache = members;
}

async function loadFromBlob(): Promise<Member[] | null> {
  if (!useBlobStorage()) return null;

  try {
    const { blobs } = await list({ prefix: "data/members", limit: 1 });
    const blob = blobs[0];
    if (!blob?.url) return null;

    const response = await fetch(blob.url, { cache: "no-store" });
    if (!response.ok) return null;

    const data = (await response.json()) as Member[];
    return Array.isArray(data) ? data : null;
  } catch (error) {
    console.error("Failed to load members from Blob:", error);
    return null;
  }
}

async function saveToBlob(members: Member[]) {
  if (!useBlobStorage()) return;

  await put(BLOB_PATH, JSON.stringify(members), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
  });
}

async function loadMembers(): Promise<Member[]> {
  if (useFeishuStorage()) {
    try {
      const fromFeishu = await loadAllMembersFromFeishu();
      setMemoryCache(fromFeishu);
      return fromFeishu;
    } catch (error) {
      console.error("Failed to load members from Feishu:", error);
    }
  }

  const fromBlob = await loadFromBlob();
  if (fromBlob && fromBlob.length > 0) {
    setMemoryCache(fromBlob);
    return fromBlob;
  }

  return getMemoryCache();
}

async function persistMembers(members: Member[]) {
  setMemoryCache(members);
  await saveToBlob(members);
}

function applyFormToMember(
  data: MemberFormData,
  existing?: Partial<
    Pick<
      Member,
      | "id"
      | "ownerId"
      | "createdAt"
      | "meetupStatus"
      | "meetupOriginCity"
      | "meetupOriginLat"
      | "meetupOriginLng"
      | "meetupUpdatedAt"
      | "isPublic"
    >
  >,
): Member {
  const skills = data.skills
    .split(/[,，、]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const projects = data.projects
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [name, ...rest] = line.split("|");
      return {
        name: name.trim(),
        desc: rest.join("|").trim() || name.trim(),
      };
    });

  return {
    id: existing?.id ?? crypto.randomUUID(),
    ownerId: existing?.ownerId,
    name: data.name.trim(),
    title: data.title.trim(),
    location: data.location.trim(),
    org: data.org.trim(),
    research: data.research.trim(),
    skills,
    projects,
    advantages: data.advantages.trim(),
    needs: data.needs.trim(),
    contact: {
      wechat: data.wechat?.trim(),
      email: data.email?.trim(),
      phone: data.phone?.trim(),
      github: data.github?.trim(),
    },
    meetupStatus: existing?.meetupStatus ?? "maybe",
    meetupOriginCity: existing?.meetupOriginCity,
    meetupOriginLat: existing?.meetupOriginLat,
    meetupOriginLng: existing?.meetupOriginLng,
    meetupUpdatedAt: existing?.meetupUpdatedAt,
    createdAt: existing?.createdAt ?? new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isPublic: existing?.isPublic ?? true,
  };
}

function buildMember(data: MemberFormData, ownerId?: string): Member {
  const member = applyFormToMember(data, {
    meetupStatus: "maybe",
    isPublic: true,
    ownerId,
  });
  return member;
}

export async function getAllMembers(): Promise<Member[]> {
  const members = await loadMembers();
  return members.filter((m) => m.isPublic);
}

export async function getMemberById(id: string): Promise<Member | undefined> {
  const members = await loadMembers();
  return members.find((m) => m.id === id);
}

export async function getMeetupStats(): Promise<MeetupStats> {
  const members = await getAllMembers();
  const yes = members.filter((m) => m.meetupStatus === "yes").length;
  const maybe = members.filter((m) => m.meetupStatus === "maybe").length;
  const no = members.filter((m) => m.meetupStatus === "no").length;
  return { yes, maybe, no, total: members.length };
}

export async function createMember(data: MemberFormData, ownerId?: string): Promise<Member> {
  const member = buildMember(data, ownerId);

  if (useFeishuStorage()) {
    await createMemberInFeishu(member);
    setMemoryCache([member, ...(memoryCache ?? [])]);
    return member;
  }

  const members = await loadMembers();
  await persistMembers([member, ...members]);
  return member;
}

export async function updateMember(
  id: string,
  data: MemberFormData,
): Promise<Member | undefined> {
  const members = await loadMembers();
  const index = members.findIndex((m) => m.id === id);
  if (index === -1) return undefined;

  const existing = members[index];
  const updated = applyFormToMember(data, existing);

  if (useFeishuStorage()) {
    await updateMemberInFeishu(updated);
    members[index] = updated;
    setMemoryCache([...members]);
    return updated;
  }

  members[index] = updated;
  await persistMembers([...members]);
  return updated;
}

export async function updateMeetupRegistration(
  id: string,
  data: MeetupRegistrationData,
): Promise<Member | undefined> {
  const members = await loadMembers();
  const index = members.findIndex((m) => m.id === id);
  if (index === -1) return undefined;

  const updated = {
    ...members[index],
    meetupStatus: data.meetupStatus,
    meetupOriginCity: data.meetupOriginCity?.trim() || undefined,
    meetupOriginLat: data.meetupOriginLat,
    meetupOriginLng: data.meetupOriginLng,
    meetupUpdatedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  if (useFeishuStorage()) {
    await updateMemberInFeishu(updated);
    members[index] = updated;
    setMemoryCache([...members]);
    return updated;
  }

  members[index] = updated;
  await persistMembers([...members]);
  return updated;
}

export function getUniqueSkills(members: Member[]): string[] {
  const set = new Set<string>();
  members.forEach((m) => m.skills.forEach((s) => set.add(s)));
  return Array.from(set).sort();
}

export function getUniqueLocations(members: Member[]): string[] {
  return Array.from(new Set(members.map((m) => m.location).filter(Boolean))).sort();
}
