import {
  createFeishuRecord,
  findFeishuRecordByBusinessId,
  listFeishuRecords,
  updateFeishuRecord,
} from "@/lib/feishu/bitable";
import { getFeishuTableId } from "@/lib/feishu/config";
import {
  showcaseFromFeishuFields,
  showcaseToFeishuFields,
} from "@/lib/feishu/mappers/showcase.mapper";
import type { Showcase } from "@/types/showcase";

function tableId() {
  return getFeishuTableId("showcases");
}

function fromRecord(fields: Record<string, unknown>) {
  return showcaseFromFeishuFields(fields);
}

export async function loadAllShowcasesFromFeishu(): Promise<Showcase[]> {
  const rows = await listFeishuRecords(tableId(), fromRecord);
  return rows.map((row) => row.entity);
}

export async function createShowcaseInFeishu(showcase: Showcase): Promise<void> {
  await createFeishuRecord(tableId(), showcaseToFeishuFields(showcase));
}

export async function updateShowcaseInFeishu(showcase: Showcase): Promise<void> {
  const row = await findFeishuRecordByBusinessId(
    tableId(),
    showcase.id,
    (item) => item.id,
    fromRecord,
  );
  if (!row) {
    await createShowcaseInFeishu(showcase);
    return;
  }
  await updateFeishuRecord(tableId(), row.recordId, showcaseToFeishuFields(showcase));
}
