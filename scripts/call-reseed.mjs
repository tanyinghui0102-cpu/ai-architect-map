import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const tmpSecret = path.join(__dirname, ".reseed-secret.tmp");
const secret = fs.existsSync(tmpSecret)
  ? fs.readFileSync(tmpSecret, "utf8").trim()
  : process.env.RESEED_SECRET?.trim();

if (!secret) {
  console.error("Set RESEED_SECRET or run after scripts/.reseed-secret.tmp exists");
  process.exit(1);
}

const res = await fetch("https://ai-architect-map-beryl.vercel.app/api/admin/reseed", {
  method: "POST",
  headers: { Authorization: `Bearer ${secret}` },
});
const body = await res.text();
console.log(res.status, body);

if (res.ok && fs.existsSync(tmpSecret)) {
  fs.unlinkSync(tmpSecret);
}
