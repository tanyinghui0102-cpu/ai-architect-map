import { batchCreateFeishuRecords, listFeishuRecords } from "@/lib/feishu/bitable";
import { getFeishuTableId } from "@/lib/feishu/config";
import {
  demandFromFeishuFields,
  demandToFeishuFields,
} from "@/lib/feishu/mappers/demand.mapper";
import {
  memberFromFeishuFields,
  memberToFeishuFields,
} from "@/lib/feishu/mappers/member.mapper";
import {
  showcaseFromFeishuFields,
  showcaseToFeishuFields,
} from "@/lib/feishu/mappers/showcase.mapper";
import { seedDemands } from "@/data/seed-demands";
import { seedMembers } from "@/data/seed-members";
import { seedShowcases } from "@/data/seed-showcases";

export async function syncSeedDataToFeishu(options?: { force?: boolean }) {
  const force = options?.force ?? false;

  const membersTable = getFeishuTableId("members");
  const demandsTable = getFeishuTableId("demands");
  const showcasesTable = getFeishuTableId("showcases");

  const existingMemberIds = new Set(
    (await listFeishuRecords(membersTable, memberFromFeishuFields, { force: true })).map(
      (row) => row.entity.id,
    ),
  );
  const existingDemandIds = new Set(
    (await listFeishuRecords(demandsTable, demandFromFeishuFields, { force: true })).map(
      (row) => row.entity.id,
    ),
  );
  const existingShowcaseIds = new Set(
    (await listFeishuRecords(showcasesTable, showcaseFromFeishuFields, { force: true })).map(
      (row) => row.entity.id,
    ),
  );

  const membersToImport = force
    ? seedMembers
    : seedMembers.filter((m) => !existingMemberIds.has(m.id));
  const demandsToImport = force
    ? seedDemands
    : seedDemands.filter((d) => !existingDemandIds.has(d.id));
  const showcasesToImport = force
    ? seedShowcases
    : seedShowcases.filter((s) => !existingShowcaseIds.has(s.id));

  if (membersToImport.length > 0) {
    await batchCreateFeishuRecords(
      membersTable,
      membersToImport.map((m) => memberToFeishuFields(m)),
    );
  }
  if (demandsToImport.length > 0) {
    await batchCreateFeishuRecords(
      demandsTable,
      demandsToImport.map((d) => demandToFeishuFields(d)),
    );
  }
  if (showcasesToImport.length > 0) {
    await batchCreateFeishuRecords(
      showcasesTable,
      showcasesToImport.map((s) => showcaseToFeishuFields(s)),
    );
  }

  return {
    imported: {
      members: membersToImport.length,
      demands: demandsToImport.length,
      showcases: showcasesToImport.length,
    },
    skipped: {
      members: seedMembers.length - membersToImport.length,
      demands: seedDemands.length - demandsToImport.length,
      showcases: seedShowcases.length - showcasesToImport.length,
    },
  };
}
