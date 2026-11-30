// My roster page (src/pages/roster.astro). Tap the characters you own;
// the board below then shows only those, in the home board order,
// with each tier's count recounted. The roster lives in localStorage
// (src/lib/roster.ts) — nothing is sent anywhere, nothing is ranked.
import { characterCount } from '../lib/count';
import { ROSTER_KEY, parseRoster, serializeRoster, toggleOwned } from '../lib/roster';

function init(app: HTMLElement): void {
  const toggles = [...app.querySelectorAll<HTMLButtonElement>('button[data-roster-toggle]')];
  const known = toggles.map((b) => b.dataset.rosterToggle ?? '');

  const load = (): Set<string> => {
    try {
      return parseRoster(localStorage.getItem(ROSTER_KEY), known);
    } catch {
      return new Set(); // storage blocked: the page still works for this visit
    }
  };
  const save = (owned: Set<string>): void => {
    try {
      localStorage.setItem(ROSTER_KEY, serializeRoster(owned));
    } catch {}
  };

  let owned = load();

  const render = (): void => {
    for (const b of toggles) {
      b.setAttribute('aria-pressed', String(owned.has(b.dataset.rosterToggle ?? '')));
    }
    app.querySelectorAll('[data-roster-count]').forEach((el) => {
      el.textContent = `${owned.size} of ${known.length}`;
    });
    app.querySelectorAll<HTMLElement>('[data-roster-board] .rack').forEach((rack) => {
      let mine = 0;
      rack.querySelectorAll<HTMLElement>('.chip').forEach((chip) => {
        const has = owned.has(chip.dataset.slug ?? '');
        chip.classList.toggle('owned', has);
        if (has) mine += 1;
      });
      rack.classList.toggle('has-owned', mine > 0);
      const count = rack.querySelector('.rack-count');
      if (count) count.textContent = characterCount(mine);
    });
    app.classList.toggle('roster-empty', owned.size === 0);
  };

  for (const b of toggles) {
    b.addEventListener('click', () => {
      owned = toggleOwned(owned, b.dataset.rosterToggle ?? '');
      save(owned);
      render();
    });
  }

  // The roster changed in another tab: follow it.
  window.addEventListener('storage', (e) => {
    if (e.key === ROSTER_KEY) {
      owned = load();
      render();
    }
  });

  render();
  // Shown only once this script runs: without it there is no roster.
  app.classList.add('ready');

  // A returning visitor sees their board first: the picker folds away
  // behind its summary ("Your characters · 12 of 29").
  const picker = app.querySelector<HTMLDetailsElement>('details[data-roster-picker]');
  if (picker && owned.size > 0) picker.open = false;
}

const app = document.querySelector<HTMLElement>('[data-roster-app]');
if (app) init(app);
