// Stale-data notice. The site is static, so if the daily sweeps stop
// (docs/RUNBOOK.md) a page keeps showing "Lists last checked <date>"
// with nothing to say how long ago that was — after a game update the
// board would look current when it isn't. The age is worked out when
// the page is viewed (src/scripts/freshness.ts), and past three days a
// short note says so. Nothing on the page is recomputed or hidden.
// Pure helpers, covered by site/tests/freshness.test.ts.

/** Older than this, a check is stale: the sweeps run twice a day, so
 * three days means several in a row were missed. */
export const STALE_AFTER_DAYS = 3;

const DAY_MS = 86_400_000;

/** Whole days between a check and `nowMs`, or null when the check time
 * can't be read. */
export function daysSince(iso: string, nowMs: number): number | null {
  const at = Date.parse(iso);
  if (Number.isNaN(at)) return null;
  return Math.floor((nowMs - at) / DAY_MS);
}

/** The note shown under a stale "last checked" line, or null while the
 * check is recent (or unreadable, or in the future). */
export function staleNote(iso: string, nowMs: number, what: 'lists' | 'codes'): string | null {
  const days = daysSince(iso, nowMs);
  if (days === null || days <= STALE_AFTER_DAYS) return null;
  return what === 'codes'
    ? `That was ${days} days ago, so these codes may be out of date.`
    : `That was ${days} days ago. Changes since then are not shown here.`;
}
