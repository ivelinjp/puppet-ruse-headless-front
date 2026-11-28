import test from 'node:test';
import assert from 'node:assert/strict';
import { demoEvents, formatDemoDate } from '../src/lib/program.ts';

test('demo content is local, typed and presentation-ready', () => {
  assert.ok(demoEvents.length > 0);
  assert.ok(demoEvents.every(event => event.id.startsWith('demo-') && event.title && /^\d{4}-\d{2}-\d{2}$/.test(event.date)));
  assert.match(formatDemoDate('2026-12-09'), /декември/);
});
test('invalid dates have a neutral fallback', () => {
  assert.equal(formatDemoDate('not-a-date'), 'Дата не е посочена');
});
