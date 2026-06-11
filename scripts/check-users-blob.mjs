import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { get, list } from "@vercel/blob";

const root = path.dirname(fileURLToPath(import.meta.url));

function loadEnvFile(filename) {
  const envPath = path.join(root, "..", filename);
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i === -1) continue;
    const k = t.slice(0, i).trim();
    let v = t.slice(i + 1).trim();
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1);
    }
    if (!process.env[k]) process.env[k] = v;
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env.production.local");

const { blobs } = await list({ prefix: "data/users", limit: 1 });
console.log("users blob found:", blobs.length > 0);
if (!blobs[0]?.url) process.exit(1);

const result = await get(blobs[0].url, { access: "private" });
if (!result || result.statusCode !== 200) {
  console.error("failed to read private users blob", result?.statusCode);
  process.exit(1);
}

const users = JSON.parse(await new Response(result.stream).text());
console.log("user count:", users.length);
console.log(
  "sample emails:",
  users.slice(0, 5).map((u) => u.loginEmail),
);
