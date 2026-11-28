import test from 'node:test';
import assert from 'node:assert/strict';
import { sitePages } from '../src/lib/site-pages.ts';

test('demo route paths are unique', () => {
  const paths = sitePages.map(page => page.path);
  assert.equal(new Set(paths).size, paths.length);
});

test('routes contain only local template data', () => {
  assert.ok(sitePages.every(page => page.title && page.lead && !('pageId' in page) && !('resource' in page)));
});
