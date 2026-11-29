// My roster (docs/V1.1-CANDIDATES.md item 7): the characters a visitor
// owns, kept in this browser only (localStorage `sdm.roster`). Nothing
// is sent anywhere and nothing is ranked here: the roster page only
// hides the characters you don't own on the emitted boards.
// Pure helpers, no DOM or storage access, so node:test covers them
// (site/tests/roster.test.ts) and the page script reuses them.

export const ROSTER_KEY = 'sdm.roster';

/** Read a stored roster. Anything unreadable is an empty roster, and
 * ids the site no longer knows (or repeats) are dropped. */
export function parseRoster(raw: string | null, known: Iterable<string>): Set<string> {
  const owned = new Set<string>();
  if (!raw) return owned;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return owned;
  }
  if (!Array.isArray(value)) return owned;
  const knownIds = new Set(known);
  for (const id of value) {
    if (typeof id === 'string' && knownIds.has(id)) owned.add(id);
  }
  return owned;
}

/** The stored form: a JSON array of ids, sorted so that equal rosters
 * always store equal text. */
export function serializeRoster(owned: Iterable<string>): string {
  return JSON.stringify([...owned].sort());
}

/** A new roster with `id` added, or removed if it was there. */
export function toggleOwned(owned: ReadonlySet<string>, id: string): Set<string> {
  const next = new Set(owned);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}
