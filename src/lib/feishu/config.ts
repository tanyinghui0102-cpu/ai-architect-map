export function useFeishuStorage(): boolean {
  return Boolean(
    process.env.FEISHU_APP_ID &&
      process.env.FEISHU_APP_SECRET &&
      process.env.FEISHU_BITABLE_APP_TOKEN,
  );
}

export function getFeishuAppToken(): string {
  const token = process.env.FEISHU_BITABLE_APP_TOKEN?.trim();
  if (!token) throw new Error("FEISHU_BITABLE_APP_TOKEN is not configured");
  return token;
}

export function getFeishuTableId(kind: "members" | "demands" | "showcases"): string {
  const envKey =
    kind === "members"
      ? "FEISHU_TABLE_MEMBERS"
      : kind === "demands"
        ? "FEISHU_TABLE_DEMANDS"
        : "FEISHU_TABLE_SHOWCASES";
  const tableId = process.env[envKey]?.trim();
  if (!tableId) {
    throw new Error(`${envKey} is not configured`);
  }
  return tableId;
}

export function getFeishuCacheTtlMs(): number {
  const sec = Number(process.env.FEISHU_CACHE_TTL_SEC ?? "30");
  return Number.isFinite(sec) && sec > 0 ? sec * 1000 : 30_000;
}
