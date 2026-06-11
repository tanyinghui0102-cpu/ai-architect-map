import type { Demand } from "@/types/demand";
import type { Member } from "@/types/member";

export function buildRecentItems(members: Member[], demands: Demand[] = []) {
  return [
    ...members.slice(0, 2).map((m) => ({
      id: m.id,
      label: m.name,
      href: `/member/${m.id}`,
    })),
    ...demands.slice(0, 2).map((d) => ({
      id: d.id,
      label: d.title,
      href: `/demands/${d.id}`,
    })),
  ];
}
