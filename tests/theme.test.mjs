import test from 'node:test';
import assert from 'node:assert/strict';
import { parseTheme, resolveTheme } from '../src/lib/theme.ts';

test('theme uses the system only in automatic mode', () => {
  assert.equal(parseTheme('unexpected'), 'auto');
  assert.equal(resolveTheme('auto', true), 'dark');
  assert.equal(resolveTheme('auto', false), 'light');
  assert.equal(resolveTheme('dark', false), 'dark');
  assert.equal(resolveTheme('light', true), 'light');
});
