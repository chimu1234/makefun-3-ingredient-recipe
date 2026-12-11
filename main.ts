// The 3-Ingredient Home Recipe That Tastes Expensive
// Writes the entry to $MAKEFUN_OUTPUT_DIR/entry.txt (fallback /output),
// never into the repository itself. The line is fixed and hand-written —
// drafted with the Lu Xun, Zhang Xuefeng, Feynman and Trump perspective
// skills + meme_lookup, revised once from the top candidate (dish name
// now sells the result, salt and a 5-minute rest added) — so output is
// byte-identical on every run. Exactly three ingredients: chicken
// thighs, lemon, honey. The trick is the cold pan: skin-down, untouched,
// the fat renders slowly and the skin sets glass-crisp before it can stick.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "Lemon glass chicken: 4 salted skin-on thighs, cold pan, skin-down 12min untouched; flip 4min, rest 5. Reduce juices + 1 lemon + 2 tbsp honey to sticky amber.";

const MIN_CHARS = 1;
const MAX_CHARS = 160;

// Normalize first (collapse any stray CR/LF or runs of space the constant
// could pick up in an edit), then enforce the gate on the normalized text
// and write exactly that — what is checked is what lands on disk.
const normalized = ENTRY.replace(/\r\n?/g, "\n").replace(/\s+/g, " ").trim();

const length = [...normalized].length; // code points, not UTF-16 units / bytes
if (length < MIN_CHARS || length > MAX_CHARS) {
  console.error(`entry is ${length} chars, outside the ${MIN_CHARS}-${MAX_CHARS} gate`);
  process.exit(1);
}
if (/[\r\n]/.test(normalized) || normalized === "") {
  console.error("entry must be a single non-blank line");
  process.exit(1);
}
if (normalized !== ENTRY) {
  console.error("entry constant is not already in normalized form; refusing to alter it");
  process.exit(1);
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
const outPath = join(outputDir, "entry.txt");
writeFileSync(outPath, normalized, "utf8");

// Verify after write: normalize any stray CR/LF, then compare the text
// and the raw byte length exactly, and refuse a trailing newline.
// Pure ASCII here, so chars == bytes (157), but check both anyway —
// a future edit introducing a non-ASCII character must not slip past.
const writtenBytes = readFileSync(outPath);
const written = writtenBytes.toString("utf8").replace(/\r\n?/g, "\n");
const expectedBytes = Buffer.from(normalized, "utf8");
if (written !== normalized || writtenBytes.length !== expectedBytes.length) {
  console.error("verify failed: entry.txt does not match the entry byte-for-byte");
  process.exit(1);
}
if (written.endsWith("\n")) {
  console.error("verify failed: entry.txt must not end with a newline");
  process.exit(1);
}

console.log(`wrote ${outPath} (${length} chars, ${expectedBytes.length} bytes)`);
