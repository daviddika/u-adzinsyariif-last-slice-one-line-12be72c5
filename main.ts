// Entrypoint for the "last slice" one-line entry.
//
// This file does exactly one thing: it moves the line in entry.txt into the
// harness output directory after proving the line is submittable. Proving
// it means three checks — the line exists, it fits the 140-character cap,
// and it really is a single line. The move itself is a byte-for-byte copy;
// the entry is never edited, reflowed, or re-encoded by this program.
//
// Run with:
//   MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
// With no MAKEFUN_OUTPUT_DIR set, the entry is written to /output/entry.txt.
// The checks run first and the copy second, so a rejected entry exits 1
// with a message on stderr and leaves no file in the output directory.

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// This bounty allows at most 140 characters in the entry.
const MAX_LEN = 140;

const BASE = dirname(fileURLToPath(import.meta.url));
const ENTRY = join(BASE, "entry.txt");

function fail(detail: string): never {
  process.stderr.write(`main.ts error: ${detail}\n`);
  process.exit(1);
}

function validateOrExit(contents: string): void {
  const line = contents.trim();
  if (!line) {
    fail("entry.txt is blank — write the one-line entry first");
  }
  const size = [...line].length;
  if (size > MAX_LEN) {
    fail(`entry is ${size} characters long, ${size - MAX_LEN} over the ${MAX_LEN} limit`);
  }
  if (line.indexOf("\n") !== -1 || line.indexOf("\r") !== -1) {
    fail("entry has more than one line — keep it to a single line");
  }
}

function main(): void {
  let bytes: Buffer;
  try {
    bytes = readFileSync(ENTRY);
  } catch {
    fail(`cannot read entry.txt at ${ENTRY}`);
  }
  validateOrExit(bytes.toString("utf8"));

  const outFolder = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const outFile = join(outFolder, "entry.txt");
  mkdirSync(outFolder, { recursive: true });
  writeFileSync(outFile, bytes);
  chmodSync(outFile, 0o644);
}

main();
