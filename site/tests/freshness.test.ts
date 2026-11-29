// Stale-data notice (src/lib/freshness.ts). The site is static: if the
// daily sweeps stop, a page keeps saying "last checked <date>" with no
// hint of how long ago that was. The note is decided at view time.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STALE_AFTER_DAYS, daysSince, staleNote } from '../src/lib/freshness.ts';

const CHECKED = '2026-11-01T14:05:00Z';
const HOUR = 3_600_000;
const at = (hoursLater: number) => Date.parse(CHECKED) + hoursLater * HOUR;

test('stale means older than three days (daily sweeps missed several times)', () => {
  assert.equal(STALE_AFTER_DAYS, 3);
});

test('days since a check are whole days, rounded down', () => {
  assert.equal(daysSince(CHECKED, at(0)), 0);
  assert.equal(daysSince(CHECKED, at(23)), 0);
  assert.equal(daysSince(CHECKED, at(24)), 1);
  assert.equal(daysSince(CHECKED, at(28 * 24 + 5)), 28);
});

test('an unreadable check time gives no age, and so no note', () => {
  assert.equal(daysSince('not a date', at(0)), null);
  assert.equal(staleNote('not a date', at(999), 'lists'), null);
  assert.equal(staleNote('', at(999), 'codes'), null);
});

test('a check from the future (clock skew) is not stale', () => {
  assert.equal(staleNote(CHECKED, at(-48), 'lists'), null);
});

test('no note while the check is three days old or newer', () => {
  assert.equal(staleNote(CHECKED, at(0), 'lists'), null);
  assert.equal(staleNote(CHECKED, at(3 * 24 + 23), 'lists'), null);
});

test('the lists note says how old the check is', () => {
  assert.equal(
    staleNote(CHECKED, at(4 * 24), 'lists'),
    'That was 4 days ago. Changes since then are not shown here.',
  );
});

test('the codes note warns the codes may be out of date', () => {
  assert.equal(
    staleNote(CHECKED, at(28 * 24), 'codes'),
    'That was 28 days ago, so these codes may be out of date.',
  );
});
