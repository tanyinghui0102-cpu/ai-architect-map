#!/usr/bin/env node
/**
 * 打印飞书多维表格建表说明
 * 运行: npm run feishu:guide
 */
import { TABLE_SCHEMAS } from "./feishu-schema.mjs";

const typeLabel = { 1: "文本", 3: "单选" };

console.log("=== 飞书多维表格对接指南 ===\n");

console.log("【方式 A】自动建表（推荐）");
console.log("  1. 在 .env.local 填写 FEISHU_APP_ID、FEISHU_APP_SECRET");
console.log("  2. 运行: npm run feishu:init");
console.log("     新建 Base: npm run feishu:init -- --create-base");
console.log("  3. 把脚本输出的环境变量复制到 Vercel");
console.log("  4. 在飞书表格里「添加文档应用」授权你的应用\n");

console.log("【方式 B】手动建表");
console.log("  1. https://open.feishu.cn 创建企业自建应用");
console.log("  2. 权限勾选：");
console.log("     - 查看、评论、编辑和管理多维表格 (bitable:app)");
console.log("     - 或：base:app:read / base:record:retrieve / create / update");
console.log("  3. 创建版本 → 发布 → 安装到企业");
console.log("  4. 飞书里新建多维表格，手动建下面 3 张表");
console.log("  5. Base URL 中 /base/ 后面 → FEISHU_BITABLE_APP_TOKEN");
console.log("  6. 各表 URL 中 table= 后面 → FEISHU_TABLE_*\n");

console.log("【应用权限 - 开放平台 → 权限管理 → 搜索「多维表格」】");
console.log("  ✓ bitable:app（读写多维表格）");
console.log("  ✓ 若 API 报错 99991672，检查应用是否已「添加文档应用」\n");

for (const table of TABLE_SCHEMAS) {
  console.log(`--- ${table.tableName} (${table.envKey}) ---`);
  for (const field of table.fields) {
    const type = typeLabel[field.type] ?? String(field.type);
    const opts = field.options ? ` → ${field.options.join(" / ")}` : "";
    console.log(`  ${field.name}\t[${type}]${opts}`);
  }
  console.log("");
}

console.log("环境变量清单：");
console.log("  FEISHU_APP_ID / FEISHU_APP_SECRET");
console.log("  FEISHU_BITABLE_APP_TOKEN");
console.log("  FEISHU_TABLE_MEMBERS / FEISHU_TABLE_DEMANDS / FEISHU_TABLE_SHOWCASES");
console.log("\n导入 seed 数据：");
console.log('  curl -X POST "https://www.yiwuaimap.cloud/api/admin/sync-feishu" \\');
console.log('    -H "Authorization: Bearer $RESEED_SECRET"');
console.log("\n说明：用户账号密码仍存 Blob；名片、需求、案例走飞书。");
