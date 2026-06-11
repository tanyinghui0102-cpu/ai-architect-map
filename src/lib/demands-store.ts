import { createJsonStore } from "@/lib/blob-json-store";
import { useFeishuStorage } from "@/lib/feishu/config";
import {
  createDemandInFeishu,
  loadAllDemandsFromFeishu,
  updateDemandInFeishu,
} from "@/lib/feishu/repositories/demands.repository";
import { seedDemands } from "@/data/seed-demands";
import type { Demand, DemandFormData, DemandUpdateData } from "@/types/demand";

const store = createJsonStore<Demand>({
  blobPath: "data/demands.json",
  getSeed: () => seedDemands,
});

function parseTags(tags: string) {
  return tags
    .split(/[,，、]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function applyFormToDemand(
  data: DemandFormData,
  existing?: Partial<
    Pick<
      Demand,
      | "id"
      | "ownerId"
      | "createdAt"
      | "status"
      | "isPublic"
      | "attachments"
    >
  >,
): Demand {
  return {
    id: existing?.id ?? crypto.randomUUID(),
    ownerId: existing?.ownerId,
    title: data.title.trim(),
    description: data.description.trim(),
    tags: parseTags(data.tags),
    location: data.location.trim(),
    budget: data.budget.trim(),
    timeline: data.timeline.trim(),
    company: data.company.trim(),
    contact: {
      name: data.contactName?.trim(),
      wechat: data.contactWechat?.trim(),
      email: data.contactEmail?.trim(),
      phone: data.contactPhone?.trim(),
    },
    attachments: data.attachments ?? existing?.attachments ?? [],
    status: existing?.status ?? "open",
    createdAt: existing?.createdAt ?? new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isPublic: existing?.isPublic ?? true,
  };
}

async function loadDemands(): Promise<Demand[]> {
  if (useFeishuStorage()) {
    try {
      return await loadAllDemandsFromFeishu();
    } catch (error) {
      console.error("Failed to load demands from Feishu:", error);
    }
  }
  return store.loadAll();
}

export async function getAllDemands(): Promise<Demand[]> {
  const demands = await loadDemands();
  return demands.filter((d) => d.isPublic);
}

export async function getDemandsByOwnerId(ownerId: string): Promise<Demand[]> {
  const demands = await loadDemands();
  return demands.filter((d) => d.ownerId === ownerId);
}

export async function getDemandById(id: string): Promise<Demand | undefined> {
  const demands = await loadDemands();
  return demands.find((d) => d.id === id);
}

export async function createDemand(
  data: DemandFormData,
  ownerId: string,
): Promise<Demand> {
  const demand = applyFormToDemand(data, { ownerId });

  if (useFeishuStorage()) {
    await createDemandInFeishu(demand);
    return demand;
  }

  const demands = await store.loadAll();
  await store.persistAll([demand, ...demands]);
  return demand;
}

export async function updateDemand(
  id: string,
  data: DemandUpdateData,
): Promise<Demand | undefined> {
  const demands = await loadDemands();
  const index = demands.findIndex((d) => d.id === id);
  if (index === -1) return undefined;

  const existing = demands[index];
  const updated = applyFormToDemand(data, existing);
  if (data.status) updated.status = data.status;

  if (useFeishuStorage()) {
    await updateDemandInFeishu(updated);
    return updated;
  }

  demands[index] = updated;
  await store.persistAll([...demands]);
  return updated;
}

export async function updateDemandStatus(
  id: string,
  status: Demand["status"],
): Promise<Demand | undefined> {
  const demands = await loadDemands();
  const index = demands.findIndex((d) => d.id === id);
  if (index === -1) return undefined;

  const updated = {
    ...demands[index],
    status,
    updatedAt: new Date().toISOString(),
  };

  if (useFeishuStorage()) {
    await updateDemandInFeishu(updated);
    return updated;
  }

  demands[index] = updated;
  await store.persistAll([...demands]);
  return updated;
}
