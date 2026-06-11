#!/usr/bin/env node
/**
 * 自动在飞书多维表格中创建 3 张数据表及全部字段
 *
 * 用法:
 *   1. 在 .env.local 填写 FEISHU_APP_ID、FEISHU_APP_SECRET
 *   2. 可选 FEISHU_BITABLE_APP_TOKEN（已有 Base 时填写；不填则 --create-base 新建）
 *
 *   node scripts/feishu-init-tables.mjs --create-base
 *   node scripts/feishu-init-tables.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as lark from "@larksuiteoapi/node-sdk";
import { TABLE_SCHEMAS, toFeishuFieldPayload } from "./feishu-schema.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");

function loadEnvFile(filename) {
  const filePath = path.join(root, filename);
  if (!fs.existsSync(filePath)) return;
  for (const line of fs.readFileSync(filePath, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env");

const createBase = process.argv.includes("--create-base");
const appId = process.env.FEISHU_APP_ID?.trim();
const appSecret = process.env.FEISHU_APP_SECRET?.trim();
let appToken = process.env.FEISHU_BITABLE_APP_TOKEN?.trim();

if (!appId || !appSecret) {
  console.error("请在 .env.local 配置 FEISHU_APP_ID 和 FEISHU_APP_SECRET");
  process.exit(1);
}

const client = new lark.Client({ appId, appSecret, disableTokenCache: false });

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function createBitableApp() {
  const res = await client.bitable.app.create({
    data: { name: "义乌AI架构师联盟-运营数据" },
  });
  if (res.code !== 0 || !res.data?.app?.app_token) {
    throw new Error(`创建多维表格失败 (${res.code}): ${res.msg}`);
  }
  return res.data.app;
}

async function listTables(token) {
  const items = [];
  let pageToken;
  do {
    const res = await client.bitable.appTable.list({
      path: { app_token: token },
      params: { page_size: 100, page_token: pageToken },
    });
    if (res.code !== 0) {
      throw new Error(`列出数据表失败 (${res.code}): ${res.msg}`);
    }
    items.push(...(res.data?.items ?? []));
    pageToken = res.data?.has_more ? res.data.page_token : undefined;
  } while (pageToken);
  return items;
}

async function createTable(token, schema) {
  const res = await client.bitable.appTable.create({
    path: { app_token: token },
    data: {
      table: {
        name: schema.tableName,
        fields: schema.fields.map(toFeishuFieldPayload),
      },
    },
  });
  if (res.code !== 0 || !res.data?.table_id) {
    throw new Error(`创建表「${schema.tableName}」失败 (${res.code}): ${res.msg}`);
  }
  return res.data.table_id;
}

async function deleteTable(token, tableId) {
  await client.bitable.appTable.delete({
    path: { app_token: token, table_id: tableId },
  });
}

async function main() {
  console.log("=== 飞书多维表格自动建表 ===\n");

  if (createBase || !appToken) {
    console.log("正在创建新的多维表格 Base…");
    const app = await createBitableApp();
    appToken = app.app_token;
    console.log(`Base 已创建: ${app.name}`);
    console.log(`URL: ${app.url ?? "(请在飞书云文档中打开)"}`);
    console.log(`app_token: ${appToken}\n`);

    if (app.default_table_id) {
      console.log("删除默认空表…");
      try {
        await deleteTable(appToken, app.default_table_id);
      } catch {
        console.warn("默认表删除跳过（可能已被使用）");
      }
    }
  }

  const existing = await listTables(appToken);
  const existingNames = new Set(existing.map((t) => t.name));
  const tableIds = {};

  for (const schema of TABLE_SCHEMAS) {
    if (existingNames.has(schema.tableName)) {
      const found = existing.find((t) => t.name === schema.tableName);
      tableIds[schema.envKey] = found.table_id;
      console.log(`跳过「${schema.tableName}」（已存在） table_id=${found.table_id}`);
      continue;
    }

    console.log(`创建表「${schema.tableName}」…`);
    const tableId = await createTable(appToken, schema);
    tableIds[schema.envKey] = tableId;
    console.log(`  ✓ table_id=${tableId}`);
    await sleep(300);
  }

  console.log("\n=== 请复制以下环境变量到 Vercel / .env.local ===\n");
  console.log(`FEISHU_APP_ID=${appId}`);
  console.log(`FEISHU_APP_SECRET=${appSecret}`);
  console.log(`FEISHU_BITABLE_APP_TOKEN=${appToken}`);
  console.log(`FEISHU_TABLE_MEMBERS=${tableIds.FEISHU_TABLE_MEMBERS ?? ""}`);
  console.log(`FEISHU_TABLE_DEMANDS=${tableIds.FEISHU_TABLE_DEMANDS ?? ""}`);
  console.log(`FEISHU_TABLE_SHOWCASES=${tableIds.FEISHU_TABLE_SHOWCASES ?? ""}`);

  console.log("\n=== 重要：授权应用访问多维表格 ===");
  console.log("1. 在飞书中打开该多维表格");
  console.log("2. 右上角「…」→「添加文档应用」→ 选择你的自建应用");
  console.log("   （或在表格「高级权限」里把应用加为可编辑）");
  console.log("\n=== 导入示例数据（Vercel 部署并配置变量后）===");
  console.log(
    'curl -X POST "https://www.yiwuaimap.cloud/api/admin/sync-feishu" -H "Authorization: Bearer 你的RESEED_SECRET"',
  );
  console.log("\n完成。");
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
