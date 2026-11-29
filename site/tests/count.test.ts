// The tier heading's count line (src/lib/count.ts), shared by the
// server-rendered TierLens and the My roster page script.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { characterCount } from '../src/lib/count.ts';

test('one character is singular', () => {
  assert.equal(characterCount(1), '1 character');
});

test('zero and many are plural', () => {
  assert.equal(characterCount(0), '0 characters');
  assert.equal(characterCount(2), '2 characters');
  assert.equal(characterCount(29), '29 characters');
});
