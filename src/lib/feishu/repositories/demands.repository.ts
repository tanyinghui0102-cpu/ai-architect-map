import {
  createFeishuRecord,
  findFeishuRecordByBusinessId,
  listFeishuRecords,
  updateFeishuRecord,
} from "@/lib/feishu/bitable";
import { getFeishuTableId } from "@/lib/feishu/config";
import {
  demandFromFeishuFields,
  demandToFeishuFields,
} from "@/lib/feishu/mappers/demand.mapper";
import type { Demand } from "@/types/demand";

function tableId() {
  return getFeishuTableId("demands");
}

function fromRecord(fields: Record<string, unknown>) {
  return demandFromFeishuFields(fields);
}

export async function loadAllDemandsFromFeishu(): Promise<Demand[]> {
  const rows = await listFeishuRecords(tableId(), fromRecord);
  return rows.map((row) => row.entity);
}

export async function createDemandInFeishu(demand: Demand): Promise<void> {
  await createFeishuRecord(tableId(), demandToFeishuFields(demand));
}

export async function updateDemandInFeishu(demand: Demand): Promise<void> {
  const row = await findFeishuRecordByBusinessId(
    tableId(),
    demand.id,
    (item) => item.id,
    fromRecord,
  );
  if (!row) {
    await createDemandInFeishu(demand);
    return;
  }
  await updateFeishuRecord(tableId(), row.recordId, demandToFeishuFields(demand));
}
