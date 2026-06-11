/**
 * Merge seed data into Blob JSON stores, fixing corrupted demo entries
 * while keeping user-created records (with ownerId).
 *
 * Usage: node scripts/sync-seed-to-blob.mjs
 * Requires BLOB_READ_WRITE_TOKEN in environment.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { list, put } from "@vercel/blob";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");

const token = process.env.BLOB_READ_WRITE_TOKEN;
if (!token) {
  console.error("Missing BLOB_READ_WRITE_TOKEN");
  process.exit(1);
}

function hasCorruptedText(value) {
  if (typeof value !== "string") return false;
  return /\?{3,}/.test(value) || value === "?";
}

function memberCorrupted(member) {
  return (
    hasCorruptedText(member.name) ||
    hasCorruptedText(member.title) ||
    hasCorruptedText(member.org)
  );
}

async function loadJsonFromBlob(blobPath) {
  const prefix = blobPath.replace(/\.json$/, "");
  const { blobs } = await list({ prefix, limit: 1, token });
  const blob = blobs[0];
  if (!blob?.url) return null;
  const res = await fetch(blob.url);
  if (!res.ok) return null;
  return res.json();
}

async function saveJsonToBlob(blobPath, data, access = "public") {
  await put(blobPath, JSON.stringify(data, null, 2), {
    access,
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    token,
  });
}

async function main() {
  const seedMembersPath = path.join(root, "src/data/seed-members.ts");
  const seedDemandsPath = path.join(root, "src/data/seed-demands.ts");
  const seedShowcasesPath = path.join(root, "src/data/seed-showcases.ts");

  const { seedMembers } = await import(
    pathToFileURL(path.join(root, "src/data/seed-members.ts")).href
  );
  const { seedDemands } = await import(
    pathToFileURL(path.join(root, "src/data/seed-demands.ts")).href
  );
  const { seedShowcases } = await import(
    pathToFileURL(path.join(root, "src/data/seed-showcases.ts")).href
  );

  void seedMembersPath;
  void seedDemandsPath;
  void seedShowcasesPath;

  const existingMembers = (await loadJsonFromBlob("data/members.json")) ?? [];
  const seedIds = new Set(seedMembers.map((m) => m.id));
  const keptUserMembers = existingMembers.filter(
    (m) => !seedIds.has(m.id) && m.ownerId && !memberCorrupted(m),
  );
  const removedCorrupted = existingMembers.filter(
    (m) => !seedIds.has(m.id) && (!m.ownerId || memberCorrupted(m)),
  );
  const mergedMembers = [...seedMembers, ...keptUserMembers];
  await saveJsonToBlob("data/members.json", mergedMembers);
  console.log(
    `members.json: ${mergedMembers.length} total (${seedMembers.length} seed + ${keptUserMembers.length} user kept, ${removedCorrupted.length} corrupted removed)`,
  );

  const existingDemands = (await loadJsonFromBlob("data/demands.json")) ?? [];
  const seedDemandIds = new Set(seedDemands.map((d) => d.id));
  const keptUserDemands = existingDemands.filter((d) => !seedDemandIds.has(d.id) && d.ownerId);
  await saveJsonToBlob("data/demands.json", [...seedDemands, ...keptUserDemands]);
  console.log(`demands.json: ${seedDemands.length + keptUserDemands.length} entries`);

  const existingShowcases = (await loadJsonFromBlob("data/showcases.json")) ?? [];
  const seedShowcaseIds = new Set(seedShowcases.map((s) => s.id));
  const keptUserShowcases = existingShowcases.filter((s) => !seedShowcaseIds.has(s.id));
  await saveJsonToBlob("data/showcases.json", [...seedShowcases, ...keptUserShowcases]);
  console.log(`showcases.json: ${seedShowcases.length + keptUserShowcases.length} entries`);

  console.log("Seed sync complete.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
