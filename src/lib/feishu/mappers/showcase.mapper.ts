import { SHOWCASE_FIELDS } from "@/lib/feishu/fields";
import {
  boolFromFeishu,
  boolToFeishu,
  joinList,
  parseList,
  text,
} from "@/lib/feishu/utils";
import type { FeishuFields } from "@/lib/feishu/types";
import type { Showcase } from "@/types/showcase";

export function showcaseFromFeishuFields(
  fields: Record<string, unknown>,
): Showcase | null {
  const id = text(fields[SHOWCASE_FIELDS.id]);
  if (!id) return null;

  return {
    id,
    title: text(fields[SHOWCASE_FIELDS.title]),
    description: text(fields[SHOWCASE_FIELDS.description]),
    tags: parseList(fields[SHOWCASE_FIELDS.tags]),
    industry: text(fields[SHOWCASE_FIELDS.industry]),
    outcome: text(fields[SHOWCASE_FIELDS.outcome]),
    link: text(fields[SHOWCASE_FIELDS.link]) || undefined,
    coverImage: text(fields[SHOWCASE_FIELDS.coverImage]) || undefined,
    techStack: parseList(fields[SHOWCASE_FIELDS.techStack]),
    authorName: text(fields[SHOWCASE_FIELDS.authorName]),
    authorMemberId: text(fields[SHOWCASE_FIELDS.authorMemberId]) || undefined,
    createdAt: text(fields[SHOWCASE_FIELDS.createdAt]) || new Date().toISOString(),
    isPublic: boolFromFeishu(fields[SHOWCASE_FIELDS.isPublic], true),
  };
}

export function showcaseToFeishuFields(showcase: Showcase): FeishuFields {
  return {
    [SHOWCASE_FIELDS.id]: showcase.id,
    [SHOWCASE_FIELDS.title]: showcase.title,
    [SHOWCASE_FIELDS.description]: showcase.description,
    [SHOWCASE_FIELDS.tags]: joinList(showcase.tags),
    [SHOWCASE_FIELDS.industry]: showcase.industry,
    [SHOWCASE_FIELDS.outcome]: showcase.outcome,
    [SHOWCASE_FIELDS.link]: showcase.link ?? "",
    [SHOWCASE_FIELDS.coverImage]: showcase.coverImage ?? "",
    [SHOWCASE_FIELDS.techStack]: joinList(showcase.techStack),
    [SHOWCASE_FIELDS.authorName]: showcase.authorName,
    [SHOWCASE_FIELDS.authorMemberId]: showcase.authorMemberId ?? "",
    [SHOWCASE_FIELDS.isPublic]: boolToFeishu(showcase.isPublic),
    [SHOWCASE_FIELDS.createdAt]: showcase.createdAt,
  };
}
