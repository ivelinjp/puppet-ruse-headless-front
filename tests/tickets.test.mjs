import test from 'node:test';
import assert from 'node:assert/strict';
import { demoStatuses } from '../src/lib/tickets.ts';

test('status fixtures are presentation-only and contain no ticket URLs', () => {
  assert.ok(demoStatuses.length > 0);
  assert.ok(demoStatuses.every(item => !('url' in item)));
});
