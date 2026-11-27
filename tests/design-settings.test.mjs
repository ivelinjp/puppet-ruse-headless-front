import test from 'node:test';
import assert from 'node:assert/strict';
import { contrastRatio, defaults, parseDesigns, validDesign } from '../src/lib/design-settings.ts';

test('accepts only the supported component settings', () => {
  assert.equal(validDesign(defaults.hero), true);
  assert.equal(validDesign({ ...defaults.hero, background: 'url(https://example.com)' }), false);
  assert.equal(validDesign({ ...defaults.event, spacing: 'unlimited' }), false);
});
test('ignores corrupt and unrecognized stored values', () => {
  assert.deepEqual(parseDesigns('{broken'), {});
  assert.deepEqual(parseDesigns(JSON.stringify({ version: 2, components: { hero: defaults.hero } })), {});
  assert.deepEqual(parseDesigns(JSON.stringify({ version: 1, components: { hero: defaults.hero, event: { text: 'bad' }, unknown: defaults.hero } })), { hero: defaults.hero });
});
test('calculates contrast from the two selected colours', () => {
  assert.equal(contrastRatio('#000000', '#ffffff'), 21);
  assert.equal(contrastRatio('#ffffff', '#ffffff'), 1);
});
