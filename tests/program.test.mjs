import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizePerformance, sofiaToday } from '../src/lib/program.ts';

const row = (date, time = '11:00:00') => ({ id: 17, title: { rendered: 'Представление' }, acf: { event_date: date, event_time: time } });

test('normalizes date and time with an explicit year', () => {
  assert.deepEqual(normalizePerformance(row('20261220', '12:30:00')), { id: 17, title: 'Представление', date: '2026-12-20', time: '12:30' });
});
test('rejects ambiguous or impossible dates', () => {
  for (const date of ['20 декември, неделя', '20260229', '20261301', '20260001']) assert.equal(normalizePerformance(row(date)), null);
  assert.equal(normalizePerformance(row('20240229')).date, '2024-02-29');
});
test('does not invent a time', () => {
  assert.equal(normalizePerformance(row('20261220', '25:00')).time, null);
  assert.equal(normalizePerformance(row('20261220', '')).time, null);
});
test('uses the Sofia calendar day across a UTC boundary', () => {
  assert.equal(sofiaToday(new Date('2026-11-27T22:30:00Z')), '2026-11-28');
});
