import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultBlocks, newBlock, parseDraft, validBlock, validDate } from '../src/lib/page-editor-model.ts';

test('restores a valid draft, including an empty page', () => {
  const blocks = defaultBlocks();
  assert.deepEqual(parseDraft(JSON.stringify({ version: 1, blocks })), blocks);
  assert.deepEqual(parseDraft('{"version":1,"blocks":[]}'), []);
});
test('rejects unsafe styles, duplicate IDs, invalid dates and incompatible versions', () => {
  const b = newBlock('hero', 'test-1');
  assert.equal(validBlock({ ...b, background: 'url(https://example.com)' }), false);
  assert.equal(validBlock({ ...b, date: '2026-02-29' }), false);
  assert.equal(validDate('2024-02-29'), true);
  assert.equal(parseDraft(JSON.stringify({ version: 1, blocks: [b, b] })), null);
  assert.equal(parseDraft(JSON.stringify({ version: 2, blocks: [b] })), null);
});
