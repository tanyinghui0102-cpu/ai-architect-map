import { getFeishuClient } from "@/lib/feishu/client";
import { getFeishuAppToken, getFeishuCacheTtlMs } from "@/lib/feishu/config";
import { asFeishuFields, type FeishuFields } from "@/lib/feishu/types";

export interface FeishuRecordRow<T> {
  recordId: string;
  entity: T;
}

interface CacheEntry<T> {
  rows: FeishuRecordRow<T>[];
  fetchedAt: number;
}

const tableCaches = new Map<string, CacheEntry<unknown>>();
const writeQueues = new Map<string, Promise<unknown>>();

function enqueueWrite<T>(tableId: string, task: () => Promise<T>): Promise<T> {
  const prev = writeQueues.get(tableId) ?? Promise.resolve();
  const next = prev.then(task).catch((error) => {
    console.error(`Feishu write failed for table ${tableId}:`, error);
    throw error;
  });
  writeQueues.set(tableId, next);
  return next as Promise<T>;
}

function invalidateCache(tableId: string) {
  tableCaches.delete(tableId);
}

function getCachedRows<T>(tableId: string): FeishuRecordRow<T>[] | null {
  const entry = tableCaches.get(tableId) as CacheEntry<T> | undefined;
  if (!entry) return null;
  if (Date.now() - entry.fetchedAt > getFeishuCacheTtlMs()) return null;
  return entry.rows;
}

function setCachedRows<T>(tableId: string, rows: FeishuRecordRow<T>[]) {
  tableCaches.set(tableId, { rows, fetchedAt: Date.now() });
}

function extractFields(record: { fields?: Record<string, unknown> }): Record<string, unknown> {
  return record.fields ?? {};
}

export async function listFeishuRecords<T>(
  tableId: string,
  fromRecord: (fields: Record<string, unknown>, recordId: string) => T | null,
  options?: { force?: boolean },
): Promise<FeishuRecordRow<T>[]> {
  if (!options?.force) {
    const cached = getCachedRows<T>(tableId);
    if (cached) return cached;
  }

  const client = getFeishuClient();
  const appToken = getFeishuAppToken();
  const rows: FeishuRecordRow<T>[] = [];
  let pageToken: string | undefined;

  do {
    const response = await client.bitable.appTableRecord.list({
      path: { app_token: appToken, table_id: tableId },
      params: {
        page_size: 500,
        page_token: pageToken,
      },
    });

    if (response.code !== 0) {
      throw new Error(`Feishu list failed (${response.code}): ${response.msg}`);
    }

    const items = response.data?.items ?? [];
    for (const item of items) {
      if (!item.record_id) continue;
      const entity = fromRecord(extractFields(item), item.record_id);
      if (entity) {
        rows.push({ recordId: item.record_id, entity });
      }
    }

    pageToken = response.data?.has_more ? response.data.page_token : undefined;
  } while (pageToken);

  setCachedRows(tableId, rows);
  return rows;
}

export async function createFeishuRecord(
  tableId: string,
  fields: FeishuFields,
): Promise<string> {
  return enqueueWrite(tableId, async () => {
    const client = getFeishuClient();
    const response = await client.bitable.appTableRecord.create({
      path: {
        app_token: getFeishuAppToken(),
        table_id: tableId,
      },
      data: { fields: asFeishuFields(fields) },
    });

    if (response.code !== 0 || !response.data?.record?.record_id) {
      throw new Error(`Feishu create failed (${response.code}): ${response.msg}`);
    }

    invalidateCache(tableId);
    return response.data.record.record_id;
  });
}

export async function updateFeishuRecord(
  tableId: string,
  recordId: string,
  fields: FeishuFields,
): Promise<void> {
  await enqueueWrite(tableId, async () => {
    const client = getFeishuClient();
    const response = await client.bitable.appTableRecord.update({
      path: {
        app_token: getFeishuAppToken(),
        table_id: tableId,
        record_id: recordId,
      },
      data: { fields: asFeishuFields(fields) },
    });

    if (response.code !== 0) {
      throw new Error(`Feishu update failed (${response.code}): ${response.msg}`);
    }

    invalidateCache(tableId);
  });
}

export async function batchCreateFeishuRecords(
  tableId: string,
  fieldsList: FeishuFields[],
): Promise<number> {
  if (fieldsList.length === 0) return 0;

  return enqueueWrite(tableId, async () => {
    const client = getFeishuClient();
    const chunkSize = 100;
    let created = 0;

    for (let i = 0; i < fieldsList.length; i += chunkSize) {
      const chunk = fieldsList.slice(i, i + chunkSize);
      const response = await client.bitable.appTableRecord.batchCreate({
        path: {
          app_token: getFeishuAppToken(),
          table_id: tableId,
        },
        data: {
          records: chunk.map((fields) => ({ fields: asFeishuFields(fields) })),
        },
      });

      if (response.code !== 0) {
        throw new Error(`Feishu batch create failed (${response.code}): ${response.msg}`);
      }

      created += response.data?.records?.length ?? chunk.length;
    }

    invalidateCache(tableId);
    return created;
  });
}

export async function findFeishuRecordByBusinessId<T>(
  tableId: string,
  businessId: string,
  getId: (entity: T) => string,
  fromRecord: (fields: Record<string, unknown>, recordId: string) => T | null,
): Promise<FeishuRecordRow<T> | undefined> {
  const rows = await listFeishuRecords(tableId, fromRecord);
  return rows.find((row) => getId(row.entity) === businessId);
}
