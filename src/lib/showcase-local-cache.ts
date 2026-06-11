import type { Showcase } from "@/types/showcase";

const CACHE_KEY = "ai-architect-map-showcases";

export function cacheShowcaseLocally(showcase: Showcase) {
  if (typeof window === "undefined") return;
  try {
    const existing = getLocalShowcases();
    const merged = [showcase, ...existing.filter((s) => s.id !== showcase.id)];
    localStorage.setItem(CACHE_KEY, JSON.stringify(merged));
  } catch {
    /* ignore */
  }
}

export function getLocalShowcases(): Showcase[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Showcase[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function mergeShowcases(serverShowcases: Showcase[]): Showcase[] {
  const local = getLocalShowcases();
  const map = new Map<string, Showcase>();
  serverShowcases.forEach((s) => map.set(s.id, s));
  local.forEach((s) => map.set(s.id, s));
  return Array.from(map.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function readLocalShowcaseById(id: string): Showcase | undefined {
  return getLocalShowcases().find((s) => s.id === id);
}
