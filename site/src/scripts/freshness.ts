// Stale-data notice wiring (src/lib/freshness.ts). Every "last checked"
// line that carries data-checked-at gets a short note after it once the
// check is more than three days old. Lines inside it marked
// data-fresh-only ("We check every day.") are hidden at the same time,
// since they would no longer be true.
import { staleNote } from '../lib/freshness';

const now = Date.now();
document.querySelectorAll<HTMLElement>('[data-checked-at]').forEach((stamp) => {
  const what = stamp.dataset.checkedWhat === 'codes' ? 'codes' : 'lists';
  const text = staleNote(stamp.dataset.checkedAt ?? '', now, what);
  if (!text) return;
  stamp.querySelectorAll<HTMLElement>('[data-fresh-only]').forEach((el) => {
    el.hidden = true;
  });
  const note = document.createElement('p');
  note.className = 'stale-note';
  note.setAttribute('role', 'note');
  note.textContent = text;
  stamp.after(note);
});
