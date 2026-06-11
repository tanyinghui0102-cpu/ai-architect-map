import type { Demand } from "@/types/demand";

const CACHE_KEY = "ai-architect-map-demands";

export function cacheDemandLocally(demand: Demand) {
  if (typeof window === "undefined") return;
  try {
    const existing = getLocalDemands();
    const merged = [demand, ...existing.filter((d) => d.id !== demand.id)];
    localStorage.setItem(CACHE_KEY, JSON.stringify(merged));
  } catch {
    /* ignore quota errors */
  }
}

export function getLocalDemands(): Demand[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Demand[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function mergeDemands(serverDemands: Demand[]): Demand[] {
  const local = getLocalDemands();
  const map = new Map<string, Demand>();
  serverDemands.forEach((d) => map.set(d.id, d));
  local.forEach((d) => map.set(d.id, d));
  return Array.from(map.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function readLocalDemandById(id: string): Demand | undefined {
  return getLocalDemands().find((d) => d.id === id);
}
