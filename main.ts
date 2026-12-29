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

let outCap = 65536;
let out = Buffer.allocUnsafe(outCap);
let outPos = 0;

function writeCount(n: number): void {
  if (outPos + 16 > outCap) {
    outCap *= 2;
    const next = Buffer.allocUnsafe(outCap);
    out.copy(next, 0, 0, outPos);
    out = next;
  }
  const s = String(n);
  for (let k = 0; k < s.length; k++) {
    out[outPos++] = s.charCodeAt(k);
  }
  out[outPos++] = 0x0a;
}

let inQuotes = false;
let fields = 1;
let lineStart = 0;

for (let i = 0; i < len; i++) {
  const b = buf[i];
  if (b === 0x0a) {
    writeCount(fields);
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
  writeCount(fields);
}

writeFileSync(`${outDir}/${id}.out`, out.subarray(0, outPos));
