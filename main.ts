import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const inDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const files = readdirSync(inDir);
if (files.length !== 1 || !files[0].endsWith(".in")) {
  throw new Error(`Expected single .in file in ${inDir}, got: ${files.join(", ")}`);
}

const name = files[0];
const id = name.slice(0, -3);
const buf = readFileSync(`${inDir}/${name}`);
const len = buf.length;

const counts: string[] = [];
let inQuotes = false;
let fields = 1;
let lineStart = 0;

for (let i = 0; i < len; i++) {
  const b = buf[i];
  if (b === 0x0a) {
    counts.push(String(fields));
    inQuotes = false;
    fields = 1;
    lineStart = i + 1;
  } else if (b === 0x22) {
    if (inQuotes && i + 1 < len && buf[i + 1] === 0x22) {
      i++;
    } else {
      inQuotes = !inQuotes;
    }
  } else if (b === 0x2c && !inQuotes) {
    fields++;
  }
}

if (lineStart < len) {
  counts.push(String(fields));
}

const output = counts.length > 0 ? `${counts.join("\n")}\n` : "";
writeFileSync(`${outDir}/${id}.out`, output, "utf8");
