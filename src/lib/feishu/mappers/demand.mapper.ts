import {
  DEMAND_FIELDS,
  DEMAND_STATUS_LABELS,
  DEMAND_STATUS_VALUES,
} from "@/lib/feishu/fields";
import {
  boolFromFeishu,
  boolToFeishu,
  joinList,
  parseJsonField,
  parseList,
  stringifyJsonField,
  text,
} from "@/lib/feishu/utils";
import type { FeishuFields } from "@/lib/feishu/types";
import type { Demand, DemandAttachment } from "@/types/demand";

export function demandFromFeishuFields(
  fields: Record<string, unknown>,
): Demand | null {
  const id = text(fields[DEMAND_FIELDS.id]);
  if (!id) return null;

  const statusLabel = text(fields[DEMAND_FIELDS.status]);
  const status = DEMAND_STATUS_VALUES[statusLabel] ?? "open";

  return {
    id,
    ownerId: text(fields[DEMAND_FIELDS.ownerId]) || undefined,
    title: text(fields[DEMAND_FIELDS.title]),
    description: text(fields[DEMAND_FIELDS.description]),
    tags: parseList(fields[DEMAND_FIELDS.tags]),
    location: text(fields[DEMAND_FIELDS.location]),
    budget: text(fields[DEMAND_FIELDS.budget]),
    timeline: text(fields[DEMAND_FIELDS.timeline]),
    company: text(fields[DEMAND_FIELDS.company]),
    contact: {
      name: text(fields[DEMAND_FIELDS.contactName]) || undefined,
      wechat: text(fields[DEMAND_FIELDS.contactWechat]) || undefined,
      email: text(fields[DEMAND_FIELDS.contactEmail]) || undefined,
      phone: text(fields[DEMAND_FIELDS.contactPhone]) || undefined,
    },
    attachments:
      parseJsonField<DemandAttachment[]>(fields[DEMAND_FIELDS.attachments]) ?? [],
    status,
    createdAt: text(fields[DEMAND_FIELDS.createdAt]) || new Date().toISOString(),
    updatedAt: text(fields[DEMAND_FIELDS.updatedAt]) || undefined,
    isPublic: boolFromFeishu(fields[DEMAND_FIELDS.isPublic], true),
  };
}

export function demandToFeishuFields(demand: Demand): FeishuFields {
  return {
    [DEMAND_FIELDS.id]: demand.id,
    [DEMAND_FIELDS.ownerId]: demand.ownerId ?? "",
    [DEMAND_FIELDS.title]: demand.title,
    [DEMAND_FIELDS.description]: demand.description,
    [DEMAND_FIELDS.tags]: joinList(demand.tags),
    [DEMAND_FIELDS.location]: demand.location,
    [DEMAND_FIELDS.budget]: demand.budget,
    [DEMAND_FIELDS.timeline]: demand.timeline,
    [DEMAND_FIELDS.company]: demand.company,
    [DEMAND_FIELDS.contactName]: demand.contact.name ?? "",
    [DEMAND_FIELDS.contactWechat]: demand.contact.wechat ?? "",
    [DEMAND_FIELDS.contactEmail]: demand.contact.email ?? "",
    [DEMAND_FIELDS.contactPhone]: demand.contact.phone ?? "",
    [DEMAND_FIELDS.attachments]: stringifyJsonField(demand.attachments ?? []),
    [DEMAND_FIELDS.status]: DEMAND_STATUS_LABELS[demand.status],
    [DEMAND_FIELDS.isPublic]: boolToFeishu(demand.isPublic),
    [DEMAND_FIELDS.createdAt]: demand.createdAt,
    [DEMAND_FIELDS.updatedAt]: demand.updatedAt ?? demand.createdAt,
  };
}
