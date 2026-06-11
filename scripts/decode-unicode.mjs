import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "src");

function decodeUnicodeEscapes(content) {
  return content.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) =>
    String.fromCharCode(parseInt(hex, 16)),
  );
}

function walk(dir, files = []) {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) walk(full, files);
    else if (/\.(tsx?|jsx?)$/.test(name)) files.push(full);
  }
  return files;
}

let count = 0;
for (const file of walk(root)) {
  const raw = fs.readFileSync(file, "utf8");
  if (!/\\u[0-9a-fA-F]{4}/.test(raw)) continue;
  const decoded = decodeUnicodeEscapes(raw);
  fs.writeFileSync(file, decoded, "utf8");
  console.log("fixed:", path.relative(root, file));
  count++;
}
console.log(`Done. ${count} files updated.`);
