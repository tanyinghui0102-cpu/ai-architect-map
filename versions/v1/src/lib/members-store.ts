import { list, put } from "@vercel/blob";
import { seedMembers } from "@/data/seed-members";
import type { MeetupStats, Member, MemberFormData } from "@/types/member";

const BLOB_PATH = "data/members.json";

let memoryCache: Member[] | null = null;

function useBlobStorage() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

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

function buildMember(data: MemberFormData): Member {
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
    id: crypto.randomUUID(),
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
    meetupStatus: data.meetupStatus,
    createdAt: new Date().toISOString(),
    isPublic: true,
  };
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

export async function createMember(data: MemberFormData): Promise<Member> {
  const members = await loadMembers();
  const member = buildMember(data);
  await persistMembers([member, ...members]);
  return member;
}

export async function updateMeetupStatus(
  id: string,
  status: Member["meetupStatus"],
): Promise<Member | undefined> {
  const members = await loadMembers();
  const index = members.findIndex((m) => m.id === id);
  if (index === -1) return undefined;

  members[index] = { ...members[index], meetupStatus: status };
  await persistMembers([...members]);
  return members[index];
}

export function getUniqueSkills(members: Member[]): string[] {
  const set = new Set<string>();
  members.forEach((m) => m.skills.forEach((s) => set.add(s)));
  return Array.from(set).sort();
}

export function getUniqueLocations(members: Member[]): string[] {
  return Array.from(new Set(members.map((m) => m.location).filter(Boolean))).sort();
}
