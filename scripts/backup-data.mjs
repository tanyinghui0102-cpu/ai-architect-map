/**
 * Backup all JSON data stores from Vercel Blob to local backups/ folder.
 * Usage: BLOB_READ_WRITE_TOKEN=xxx node scripts/backup-data.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { get, list } from "@vercel/blob";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");

const token = process.env.BLOB_READ_WRITE_TOKEN;
if (!token) {
  console.error("Missing BLOB_READ_WRITE_TOKEN");
  process.exit(1);
}

const targets = [
  { prefix: "data/users", filename: "users.json", private: false },
  { prefix: "data/members", filename: "members.json", private: false },
  { prefix: "data/demands", filename: "demands.json", private: false },
  { prefix: "data/showcases", filename: "showcases.json", private: false },
];

const date = new Date().toISOString().slice(0, 10);
const outDir = path.join(root, "backups", date);
fs.mkdirSync(outDir, { recursive: true });

async function backupOne({ prefix, filename, private: isPrivate }) {
  const { blobs } = await list({ prefix, limit: 1, token });
  const blob = blobs[0];
  if (!blob?.url) {
    console.warn(`Skip ${filename}: not found in Blob`);
    return;
  }

  let text;
  if (isPrivate) {
    const result = await get(blob.url, { access: "private", token });
    text = await new Response(result.stream).text();
  } else {
    const res = await fetch(blob.url);
    text = await res.text();
  }

  const outPath = path.join(outDir, filename);
  fs.writeFileSync(outPath, text, "utf8");
  console.log(`Saved ${outPath}`);
}

for (const target of targets) {
  await backupOne(target);
}

console.log(`Backup complete: ${outDir}`);
