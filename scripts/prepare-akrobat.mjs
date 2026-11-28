/* Place approved local font files in public/assets/fonts/ if the project has rights to use them.
 * This helper deliberately does not download files or read staging snapshots.
 */
import { copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const [source, destination = 'public/assets/fonts'] = process.argv.slice(2);
if (!source) {
  console.log('Usage: node scripts/prepare-akrobat.mjs <local-font-file> [output-directory]');
  process.exit(0);
}
await mkdir(destination, { recursive: true });
await copyFile(source, path.join(destination, path.basename(source)));
console.log(`Copied local font file to ${destination}. Verify its license before use.`);
