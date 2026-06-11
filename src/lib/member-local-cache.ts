import type { Member } from "@/types/member";

const STORAGE_KEY = "ai-architect-map:members";

export function cacheMemberLocally(member: Member) {
  if (typeof window === "undefined") return;
  const members = readLocalMembers().filter((m) => m.id !== member.id);
  members.unshift(member);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(members));
}

export function readLocalMembers(): Member[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Member[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function readLocalMemberById(id: string): Member | undefined {
  return readLocalMembers().find((m) => m.id === id);
}

export function getLatestCachedMemberId(): string | null {
  const members = readLocalMembers();
  return members[0]?.id ?? null;
}

export function mergeMembers(serverMembers: Member[]): Member[] {
  const map = new Map<string, Member>();
  for (const member of serverMembers) {
    map.set(member.id, member);
  }
  for (const local of readLocalMembers()) {
    const existing = map.get(local.id);
    if (!existing) {
      map.set(local.id, local);
      continue;
    }
    const localMeetupAt = local.meetupUpdatedAt
      ? new Date(local.meetupUpdatedAt).getTime()
      : 0;
    const serverMeetupAt = existing.meetupUpdatedAt
      ? new Date(existing.meetupUpdatedAt).getTime()
      : 0;
    if (localMeetupAt > serverMeetupAt) {
      map.set(local.id, {
        ...existing,
        meetupStatus: local.meetupStatus,
        meetupOriginCity: local.meetupOriginCity,
        meetupOriginLat: local.meetupOriginLat,
        meetupOriginLng: local.meetupOriginLng,
        meetupUpdatedAt: local.meetupUpdatedAt,
      });
    }
  }
  return Array.from(map.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}
