// My roster helpers (src/lib/roster.ts): the stored set of characters a
// visitor owns. Run with `pnpm test` (node:test, Node's type stripping).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ROSTER_KEY,
  parseRoster,
  serializeRoster,
  toggleOwned,
} from '../src/lib/roster.ts';

const KNOWN = ['mina', 'narae', 'chloe'];

test('the storage key follows the site sdm.* convention', () => {
  assert.equal(ROSTER_KEY, 'sdm.roster');
});

test('a first visit (nothing stored) is an empty roster', () => {
  assert.deepEqual([...parseRoster(null, KNOWN)], []);
});

test('unreadable storage is an empty roster, never an error', () => {
  for (const raw of ['', 'not json', '{"mina":true}', '42', 'null', '"mina"']) {
    assert.deepEqual([...parseRoster(raw, KNOWN)], [], `raw = ${raw}`);
  }
});

test('ids the site no longer knows, repeats and non-strings are dropped', () => {
  const owned = parseRoster('["mina","ghost","mina",3,null,"narae"]', KNOWN);
  assert.deepEqual([...owned].sort(), ['mina', 'narae']);
});

test('the stored form is a sorted JSON array, so equal rosters store equal text', () => {
  assert.equal(serializeRoster(new Set(['narae', 'chloe', 'mina'])), '["chloe","mina","narae"]');
  assert.equal(serializeRoster(new Set()), '[]');
});

test('a stored roster reads back as the same set', () => {
  const owned = new Set(['narae', 'mina']);
  assert.deepEqual(parseRoster(serializeRoster(owned), KNOWN), owned);
});

test('toggling adds a character, toggling again removes it', () => {
  const start = new Set(['mina']);
  const added = toggleOwned(start, 'narae');
  assert.deepEqual([...added].sort(), ['mina', 'narae']);
  const removed = toggleOwned(added, 'mina');
  assert.deepEqual([...removed], ['narae']);
});

test('toggling returns a new set and leaves the old one alone', () => {
  const start = new Set(['mina']);
  toggleOwned(start, 'narae');
  assert.deepEqual([...start], ['mina']);
});
