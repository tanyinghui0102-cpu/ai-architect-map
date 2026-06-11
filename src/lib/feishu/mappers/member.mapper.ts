import {
  MEMBER_FIELDS,
  MEETUP_STATUS_LABELS,
  MEETUP_STATUS_VALUES,
} from "@/lib/feishu/fields";
import {
  boolFromFeishu,
  boolToFeishu,
  joinList,
  numberOrUndefined,
  parseList,
  text,
} from "@/lib/feishu/utils";
import type { FeishuFields } from "@/lib/feishu/types";
import type { Member, MemberProject } from "@/types/member";

function parseProjects(value: unknown): MemberProject[] {
  const raw = text(value);
  if (!raw) return [];

  return raw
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
}

function formatProjects(projects: MemberProject[]): string {
  return projects.map((p) => `${p.name}|${p.desc}`).join("\n");
}

export function memberFromFeishuFields(
  fields: Record<string, unknown>,
): Member | null {
  const id = text(fields[MEMBER_FIELDS.id]);
  if (!id) return null;

  const meetupLabel = text(fields[MEMBER_FIELDS.meetupStatus]);
  const meetupStatus = MEETUP_STATUS_VALUES[meetupLabel] ?? "maybe";

  return {
    id,
    ownerId: text(fields[MEMBER_FIELDS.ownerId]) || undefined,
    name: text(fields[MEMBER_FIELDS.name]),
    title: text(fields[MEMBER_FIELDS.title]),
    location: text(fields[MEMBER_FIELDS.location]),
    org: text(fields[MEMBER_FIELDS.org]),
    research: text(fields[MEMBER_FIELDS.research]),
    skills: parseList(fields[MEMBER_FIELDS.skills]),
    projects: parseProjects(fields[MEMBER_FIELDS.projects]),
    advantages: text(fields[MEMBER_FIELDS.advantages]),
    needs: text(fields[MEMBER_FIELDS.needs]),
    contact: {
      wechat: text(fields[MEMBER_FIELDS.wechat]) || undefined,
      email: text(fields[MEMBER_FIELDS.email]) || undefined,
      phone: text(fields[MEMBER_FIELDS.phone]) || undefined,
      github: text(fields[MEMBER_FIELDS.github]) || undefined,
    },
    meetupStatus,
    meetupOriginCity: text(fields[MEMBER_FIELDS.meetupOriginCity]) || undefined,
    meetupOriginLat: numberOrUndefined(fields[MEMBER_FIELDS.meetupOriginLat]),
    meetupOriginLng: numberOrUndefined(fields[MEMBER_FIELDS.meetupOriginLng]),
    createdAt: text(fields[MEMBER_FIELDS.createdAt]) || new Date().toISOString(),
    updatedAt: text(fields[MEMBER_FIELDS.updatedAt]) || undefined,
    isPublic: boolFromFeishu(fields[MEMBER_FIELDS.isPublic], true),
  };
}

export function memberToFeishuFields(member: Member): FeishuFields {
  return {
    [MEMBER_FIELDS.id]: member.id,
    [MEMBER_FIELDS.ownerId]: member.ownerId ?? "",
    [MEMBER_FIELDS.name]: member.name,
    [MEMBER_FIELDS.title]: member.title,
    [MEMBER_FIELDS.location]: member.location,
    [MEMBER_FIELDS.org]: member.org,
    [MEMBER_FIELDS.research]: member.research,
    [MEMBER_FIELDS.skills]: joinList(member.skills),
    [MEMBER_FIELDS.projects]: formatProjects(member.projects),
    [MEMBER_FIELDS.advantages]: member.advantages,
    [MEMBER_FIELDS.needs]: member.needs,
    [MEMBER_FIELDS.wechat]: member.contact.wechat ?? "",
    [MEMBER_FIELDS.email]: member.contact.email ?? "",
    [MEMBER_FIELDS.phone]: member.contact.phone ?? "",
    [MEMBER_FIELDS.github]: member.contact.github ?? "",
    [MEMBER_FIELDS.meetupStatus]: MEETUP_STATUS_LABELS[member.meetupStatus],
    [MEMBER_FIELDS.meetupOriginCity]: member.meetupOriginCity ?? "",
    [MEMBER_FIELDS.meetupOriginLat]:
      member.meetupOriginLat != null ? String(member.meetupOriginLat) : "",
    [MEMBER_FIELDS.meetupOriginLng]:
      member.meetupOriginLng != null ? String(member.meetupOriginLng) : "",
    [MEMBER_FIELDS.isPublic]: boolToFeishu(member.isPublic),
    [MEMBER_FIELDS.createdAt]: member.createdAt,
    [MEMBER_FIELDS.updatedAt]: member.updatedAt ?? member.createdAt,
  };
}
