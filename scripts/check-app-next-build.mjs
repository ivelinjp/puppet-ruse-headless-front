import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const dist = 'dist';
const mount = '/app-next/';
const routeFiles = readdirSync(dist, { recursive: true })
  .filter(file => path.basename(file) === 'index.html');
assert.ok(routeFiles.length > 0, 'Build has no pages');

function localAsset(url) {
  assert.ok(url.startsWith(mount), `URL outside App-next: ${url}`);
  const pathname = new URL(url, 'https://example.invalid').pathname;
  const relative = decodeURIComponent(pathname.slice(mount.length));
  assert.ok(existsSync(path.join(dist, pathname.endsWith('/') ? relative + 'index.html' : relative)), url);
}

for (const file of routeFiles) {
  const html = readFileSync(path.join(dist, file), 'utf8');
  assert.match(html, /<meta name="robots" content="noindex, nofollow"/, file);
  assert.ok(html.includes(`href="${mount}manifest.webmanifest"`), file);
  assert.ok(html.includes(`href="${mount}assets/icons/icon-192.png"`), file);
  for (const [, url] of html.matchAll(/\b(?:href|src)="(\/(?!\/)[^"]*)"/g)) localAsset(url);
}

const manifest = JSON.parse(readFileSync(path.join(dist, 'manifest.webmanifest'), 'utf8'));
assert.equal(manifest.id, mount);
assert.equal(manifest.scope, mount);
localAsset(manifest.start_url);
for (const { src } of manifest.icons) localAsset(src);
assert.ok(existsSync(path.join(dist, 'worker.js')));
for (const weight of ['Regular', 'ExtraBold']) localAsset(`${mount}assets/fonts/Akrobat-${weight}.woff2`);
console.log(`Checked ${routeFiles.length} routes, local links, PWA and staging robots metadata.`);
