// The count line under each tier heading ("1 character", "6 characters").
// One function for the server-rendered heading (TierLens.astro) and for
// the My roster script, which recounts a tier after hiding characters.
export function characterCount(n: number): string {
  return `${n} ${n === 1 ? 'character' : 'characters'}`;
}
