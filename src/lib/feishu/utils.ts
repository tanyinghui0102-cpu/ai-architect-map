export function text(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === "string") return item;
        if (item && typeof item === "object" && "text" in item) {
          return String((item as { text?: string }).text ?? "");
        }
        return String(item);
      })
      .join(",")
      .trim();
  }
  if (typeof value === "object" && value !== null && "text" in value) {
    return String((value as { text?: string }).text ?? "").trim();
  }
  return String(value).trim();
}

export function parseList(value: unknown): string[] {
  const raw = text(value);
  if (!raw) return [];
  return raw
    .split(/[,，、]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function joinList(items: string[]): string {
  return items.join("，");
}

export function boolFromFeishu(value: unknown, defaultValue = true): boolean {
  const raw = text(value);
  if (!raw) return defaultValue;
  if (raw === "是" || raw === "true" || raw === "1") return true;
  if (raw === "否" || raw === "false" || raw === "0") return false;
  return defaultValue;
}

export function boolToFeishu(value: boolean): string {
  return value ? "是" : "否";
}

export function numberOrUndefined(value: unknown): number | undefined {
  const raw = text(value);
  if (!raw) return undefined;
  const num = Number(raw);
  return Number.isFinite(num) ? num : undefined;
}

export function parseJsonField<T>(value: unknown): T | undefined {
  const raw = text(value);
  if (!raw) return undefined;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return undefined;
  }
}

export function stringifyJsonField(value: unknown): string {
  if (value == null) return "";
  try {
    return JSON.stringify(value);
  } catch {
    return "";
  }
}
