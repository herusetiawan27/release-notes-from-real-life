// Release Notes From Real Life — make.fun entry.
//
// A single brutally honest changelog line for an everyday habit:
// the "just five more minutes" doomscroll that ends at 3:12 a.m.
// The program validates the line against the competition gate
// (one line, 1-160 characters, not only whitespace) and writes it
// to $MAKEFUN_OUTPUT_DIR/entry.txt, then reads it back to verify
// byte-for-byte, exactly as the grader will read it.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "v1.3.0: 'Just five more minutes' ended at 03:12 after 7h 41m of screen time. Fix: none — the user filed this bug against themselves.";

const MAX_CHARS = 160;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// Every gate the sealed scorer applies to /output/entry.txt, checked
// here before anything is written. Returns the entry's length in
// Unicode code points so the caller can report it.
function validateEntry(text: string): number {
  // Exactly one line: no line breaks of either kind inside the text.
  if (text.includes("\n") || text.includes("\r")) {
    fail("entry must be a single line");
  }
  // Between 1 and 160 characters, and not only whitespace.
  const chars = [...text].length;
  if (chars < 1 || chars > MAX_CHARS) {
    fail(`entry is ${chars} characters, must be 1-${MAX_CHARS}`);
  }
  if (text.trim().length === 0) {
    fail("entry must not be only whitespace");
  }
  // Safety margin: the text is short in UTF-8 bytes too, so no
  // character-counting convention can push it over the 160 cap.
  const bytes = Buffer.byteLength(text, "utf8");
  if (bytes > MAX_CHARS) {
    fail(`entry is ${bytes} UTF-8 bytes, over the ${MAX_CHARS} cap`);
  }
  return chars;
}

const length = validateEntry(ENTRY);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ENTRY, "utf8");

// Read it back and verify it matches, exactly as the grader will read it.
const roundTrip = readFileSync(outPath, "utf8");
if (roundTrip !== ENTRY) {
  fail("round-trip verification failed: file contents differ from the entry");
}

console.log(`wrote ${outPath} (${length} characters)`);
console.log(ENTRY);
