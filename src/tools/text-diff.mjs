import { $ } from '../app/playground-ui.mjs';
import { compareLines } from '../lib/line-diff.mjs';

const form = $('#diff-form');
const status = $('#diff-status');
const list = $('#diff-lines');
const prefix = { unchanged: 'Unchanged', removed: 'Removed', added: 'Added' };
const marks = { unchanged: '·', removed: '−', added: '+' };

function clear() {
  list.hidden = true;
  list.replaceChildren();
}

form.addEventListener('input', () => {
  clear();
  status.textContent = 'Select Compare text to apply your changes.';
});

form.addEventListener('submit', event => {
  event.preventDefault();
  clear();
  const values = new FormData(form);
  try {
    const changes = compareLines(values.get('before'), values.get('after'));
    const rows = document.createDocumentFragment();
    for (const { kind, text } of changes) {
      const row = document.createElement('li');
      const badge = document.createElement('span');
      const label = document.createElement('span');
      const line = document.createElement('code');
      row.dataset.change = kind;
      badge.textContent = marks[kind];
      badge.setAttribute('aria-hidden', 'true');
      label.className = 'visually-hidden';
      label.textContent = prefix[kind] + ' line. ';
      line.textContent = text;
      row.append(badge, label, line);
      rows.append(row);
    }
    list.append(rows);
    list.hidden = !changes.length;
    const added = changes.filter(line => line.kind === 'added').length;
    const removed = changes.filter(line => line.kind === 'removed').length;
    status.textContent = added || removed ? added + ' added · ' + removed + ' removed'
      : changes.length ? 'The versions are identical.' : 'Enter either version to compare.';
  } catch (error) {
    status.textContent = error.message;
  }
});
