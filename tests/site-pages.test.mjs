import test from 'node:test';
import assert from 'node:assert/strict';
import { sitePages } from '../src/lib/site-pages.ts';

test('menu paths are unique and cover the main staging sections', () => {
  const paths = sitePages.map(page => page.path);
  assert.equal(new Set(paths).size, paths.length);
  for (const path of ['програма', 'новини', 'спектакли', 'архив-представления', 'видео', 'екип', 'за-нас/история', 'за-нас/награди-и-участия', 'sponsors', 'за-нас/база', 'за-вас', 'контакти']) assert.ok(paths.includes(path), path);
});
test('content templates specify a public data source', () => {
  for (const page of sitePages) {
    if (page.kind === 'editorial') assert.ok(Number.isSafeInteger(page.pageId) && page.pageId > 0, page.path);
    if (page.kind === 'collection' || page.kind === 'detail') assert.ok(page.resource, page.path);
  }
});
