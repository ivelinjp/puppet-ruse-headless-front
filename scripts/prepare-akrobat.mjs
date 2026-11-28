import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const source = process.argv[2];
assert.ok(source, 'Usage: node scripts/prepare-akrobat.mjs PATH_TO_STAGING_FONTS');
const fonts = [
  ['Akrobat-Regular.woff2', '1d02b15566e3a4204fbdae6ac794f8ebb3b5bd84304268fca94115a1c0635945'],
  ['Akrobat-ExtraBold.woff2', 'f5ba4beb3f530d95972874fec182b7da763e394695325d1cc3a6dfd3f18db6a5'],
];
const files = await Promise.all(fonts.map(async ([name, signature]) => {
  const bytes = await readFile(path.join(source, name));
  const hash = createHash('sha256').update(bytes).digest('hex');
  assert.equal(hash, signature, `Unexpected staging font: ${name}`);
  return [name, bytes];
}));
const dest = new URL('../public/assets/fonts/', import.meta.url);
await mkdir(dest, { recursive: true });
await Promise.all(files.map(([name, bytes]) => writeFile(new URL(name, dest), bytes)));
