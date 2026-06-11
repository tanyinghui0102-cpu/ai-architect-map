import {
  createFeishuRecord,
  findFeishuRecordByBusinessId,
  listFeishuRecords,
  updateFeishuRecord,
} from "@/lib/feishu/bitable";
import { getFeishuTableId } from "@/lib/feishu/config";
import {
  memberFromFeishuFields,
  memberToFeishuFields,
} from "@/lib/feishu/mappers/member.mapper";
import type { Member } from "@/types/member";

function tableId() {
  return getFeishuTableId("members");
}

function fromRecord(fields: Record<string, unknown>) {
  return memberFromFeishuFields(fields);
}

export async function loadAllMembersFromFeishu(): Promise<Member[]> {
  const rows = await listFeishuRecords(tableId(), fromRecord);
  return rows.map((row) => row.entity);
}

export async function createMemberInFeishu(member: Member): Promise<void> {
  await createFeishuRecord(tableId(), memberToFeishuFields(member));
}

export async function updateMemberInFeishu(member: Member): Promise<void> {
  const row = await findFeishuRecordByBusinessId(
    tableId(),
    member.id,
    (item) => item.id,
    fromRecord,
  );
  if (!row) {
    await createMemberInFeishu(member);
    return;
  }
  await updateFeishuRecord(tableId(), row.recordId, memberToFeishuFields(member));
}
