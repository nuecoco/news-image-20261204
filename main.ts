// news-image-20261204 entrypoint.
// Copies the pre-drawn entry.png into the output directory.
// Node 22, standard library only. No network, no randomness.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const SRC = new URL("./entry.png", import.meta.url).pathname;

const bytes = readFileSync(SRC);
if (bytes.length > 1048576) {
  throw new Error(`entry.png is ${bytes.length} bytes, over the 1 MiB limit`);
}
if (bytes[0] !== 0x89 || bytes[1] !== 0x50 || bytes[2] !== 0x4e || bytes[3] !== 0x47) {
  throw new Error("entry.png does not start with the PNG magic bytes");
}
const width = bytes.readUInt32BE(16); // IHDR width, big-endian
const height = bytes.readUInt32BE(20); // IHDR height, big-endian
if (width > 1024 || height > 1024) {
  throw new Error(`entry.png is ${width}x${height}, over the 1024x1024 limit`);
}

if (!existsSync(OUT_DIR)) {
  mkdirSync(OUT_DIR, { recursive: true });
}
const dest = join(OUT_DIR, "entry.png");
copyFileSync(SRC, dest);
console.log(`wrote ${dest} (${width}x${height}, ${bytes.length} bytes)`);
