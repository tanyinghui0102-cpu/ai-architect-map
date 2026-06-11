import { createJsonStore } from "@/lib/blob-json-store";
import { useFeishuStorage } from "@/lib/feishu/config";
import {
  createShowcaseInFeishu,
  loadAllShowcasesFromFeishu,
  updateShowcaseInFeishu,
} from "@/lib/feishu/repositories/showcases.repository";
import { seedShowcases } from "@/data/seed-showcases";
import type { Showcase, ShowcaseFormData } from "@/types/showcase";

const store = createJsonStore<Showcase>({
  blobPath: "data/showcases.json",
  getSeed: () => seedShowcases,
});

function parseList(value: string) {
  return value
    .split(/[,，、]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function applyFormToShowcase(
  data: ShowcaseFormData,
  existing?: Pick<Showcase, "id" | "createdAt" | "isPublic">,
): Showcase {
  return {
    id: existing?.id ?? crypto.randomUUID(),
    title: data.title.trim(),
    description: data.description.trim(),
    tags: parseList(data.tags),
    industry: data.industry.trim(),
    outcome: data.outcome.trim(),
    link: data.link?.trim(),
    coverImage: data.coverImage?.trim(),
    techStack: parseList(data.techStack),
    authorName: data.authorName.trim(),
    authorMemberId: data.authorMemberId?.trim(),
    createdAt: existing?.createdAt ?? new Date().toISOString(),
    isPublic: existing?.isPublic ?? true,
  };
}

async function loadShowcases(): Promise<Showcase[]> {
  if (useFeishuStorage()) {
    try {
      return await loadAllShowcasesFromFeishu();
    } catch (error) {
      console.error("Failed to load showcases from Feishu:", error);
    }
  }
  return store.loadAll();
}

export async function getAllShowcases(): Promise<Showcase[]> {
  const showcases = await loadShowcases();
  return showcases.filter((s) => s.isPublic);
}

export async function getShowcaseById(id: string): Promise<Showcase | undefined> {
  const showcases = await loadShowcases();
  return showcases.find((s) => s.id === id);
}

export async function createShowcase(data: ShowcaseFormData): Promise<Showcase> {
  const showcase = applyFormToShowcase(data);

  if (useFeishuStorage()) {
    await createShowcaseInFeishu(showcase);
    return showcase;
  }

  const showcases = await store.loadAll();
  await store.persistAll([showcase, ...showcases]);
  return showcase;
}

export async function updateShowcase(
  id: string,
  data: ShowcaseFormData,
): Promise<Showcase | undefined> {
  const showcases = await loadShowcases();
  const index = showcases.findIndex((s) => s.id === id);
  if (index === -1) return undefined;

  const existing = showcases[index];
  const updated = applyFormToShowcase(data, existing);

  if (useFeishuStorage()) {
    await updateShowcaseInFeishu(updated);
    return updated;
  }

  showcases[index] = updated;
  await store.persistAll([...showcases]);
  return updated;
}
