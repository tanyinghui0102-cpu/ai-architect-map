/** 飞书多维表格写入字段（本站统一用文本/单选字符串） */
export type FeishuFields = Record<string, string | number | boolean | string[]>;

export function asFeishuFields(fields: Record<string, unknown>): FeishuFields {
  return fields as FeishuFields;
}
