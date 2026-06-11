import { list, put } from "@vercel/blob";

/**
 * 是否使用 Vercel Blob。
 * - 本地：仅当配置了 BLOB_READ_WRITE_TOKEN
 * - 线上（Vercel）：OIDC + BLOB_STORE_ID（VERCEL 环境变量由平台注入）
 */
export function useBlobStorage(): boolean {
  if (process.env.BLOB_READ_WRITE_TOKEN) return true;

  const onVercel = process.env.VERCEL === "1" || process.env.VERCEL === "true";
  if (onVercel && process.env.BLOB_STORE_ID) return true;

  return false;
}

const persistQueues = new Map<string, Promise<void>>();

function enqueuePersist(blobPath: string, task: () => Promise<void>): Promise<void> {
  const prev = persistQueues.get(blobPath) ?? Promise.resolve();
  const next = prev.then(task).catch((error) => {
    console.error(`Persist failed for ${blobPath}:`, error);
  });
  persistQueues.set(blobPath, next);
  return next;
}

export async function loadJsonFromBlob<T>(blobPath: string): Promise<T | null> {
  if (!useBlobStorage()) return null;

  const prefix = blobPath.replace(/\.json$/, "");
  try {
    const { blobs } = await list({ prefix, limit: 1 });
    const blob = blobs[0];
    if (!blob?.url) return null;

    const response = await fetch(blob.url, { cache: "no-store" });
    if (!response.ok) return null;

    return (await response.json()) as T;
  } catch (error) {
    console.error(`Failed to load ${blobPath} from Blob:`, error);
    return null;
  }
}

export async function saveJsonToBlob<T>(blobPath: string, data: T): Promise<void> {
  if (!useBlobStorage()) return;

  await enqueuePersist(blobPath, async () => {
    await put(blobPath, JSON.stringify(data), {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
    });
  });
}

export function createJsonStore<T>(options: {
  blobPath: string;
  getSeed: () => T[];
}) {
  const { blobPath, getSeed } = options;
  let memoryCache: T[] | null = null;

  function getMemoryCache(): T[] {
    if (!memoryCache) {
      memoryCache = structuredClone(getSeed());
    }
    return memoryCache;
  }

  function setMemoryCache(items: T[]) {
    memoryCache = items;
  }

  async function loadAll(): Promise<T[]> {
    const fromBlob = await loadJsonFromBlob<T[]>(blobPath);
    if (fromBlob && fromBlob.length > 0) {
      setMemoryCache(fromBlob);
      return fromBlob;
    }
    return getMemoryCache();
  }

  async function persistAll(items: T[]) {
    setMemoryCache(items);
    await saveJsonToBlob(blobPath, items);
  }

  return { loadAll, persistAll, getMemoryCache };
}
