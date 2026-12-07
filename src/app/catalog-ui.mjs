const search = document.querySelector('#search');
const filters = [...document.querySelectorAll('[data-filter]')];
const grid = document.querySelector('#cards');
const cards = [...grid.querySelectorAll('[data-kind]')];
const empty = document.querySelector('#empty');
const resultsCount = document.querySelector('#results-count');
const categoryPicker = document.querySelector('#catalog-category');
const sortPicker = document.querySelector('#catalog-sort');
const collator = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true });
const titles = new Map(cards.map(card => [card, card.querySelector('h3').textContent.trim()]));
const byTitle = (first, second) => collator.compare(titles.get(first), titles.get(second));
const sortComparators = {
  'name-asc': byTitle,
  'name-desc': (first, second) => byTitle(second, first),
  category: (first, second) => collator.compare(first.dataset.category, second.dataset.category) || byTitle(first, second),
};
const savedPrefix = 'many-doors:saved:v1:';
const savedInSession = new Map();
let selectedFilter = 'all';

function isSaved(id) {
  if (savedInSession.has(id)) return savedInSession.get(id);
  try {
    return localStorage.getItem(savedPrefix + id) === '1';
  } catch {
    return savedInSession.get(id) === true;
  }
}

function syncSavedCards() {
  for (const card of cards) {
    const saved = isSaved(card.dataset.id);
    const save = card.querySelector('.save-card');
    save.setAttribute('aria-pressed', String(saved));
    save.firstElementChild.textContent = saved ? '★' : '☆';
  }
}

for (const card of cards) {
  const save = card.querySelector('.save-card');
  save.addEventListener('click', () => {
    const id = card.dataset.id;
    const saved = !isSaved(id);
    try {
      if (saved) localStorage.setItem(savedPrefix + id, '1');
      else localStorage.removeItem(savedPrefix + id);
      savedInSession.delete(id);
    } catch {
      savedInSession.set(id, saved);
    }
    syncSavedCards();
    filterCatalog();
    if (card.hidden) document.querySelector('[data-filter="saved"]').focus();
  });
}
syncSavedCards();

function filterCatalog() {
  const terms = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  let count = 0;
  for (const card of cards) {
    const text = card.textContent.toLowerCase();
    const matchesFilter = selectedFilter === 'all' || card.dataset.kind === selectedFilter
      || (selectedFilter === 'everyday' && card.dataset.category === 'Everyday tools')
      || (selectedFilter === 'saved' && isSaved(card.dataset.id));
    const matches = matchesFilter && (!categoryPicker.value || card.dataset.category === categoryPicker.value)
      && terms.every(term => text.includes(term));
    card.hidden = !matches;
    if (matches) count++;
  }
  empty.hidden = count !== 0;
  resultsCount.textContent = count + (count === 1 ? ' experience found' : ' experiences found');
  for (const filter of filters) filter.setAttribute('aria-pressed', String(filter.dataset.filter === selectedFilter));
}

function sortCatalog() {
  const compare = sortComparators[sortPicker.value];
  grid.append(...(compare ? [...cards].sort(compare) : cards));
}

search.addEventListener('input', filterCatalog);
sortPicker.addEventListener('change', sortCatalog);
categoryPicker.addEventListener('change', filterCatalog);
window.addEventListener('storage', event => {
  if (event.key !== null && !event.key.startsWith(savedPrefix)) return;
  syncSavedCards();
  filterCatalog();
});
for (const filter of filters) {
  filter.addEventListener('click', () => { selectedFilter = filter.dataset.filter; filterCatalog(); });
}
document.querySelector('#browse-courses').addEventListener('click', () => {
  selectedFilter = 'course';
  search.value = '';
  categoryPicker.value = '';
  filterCatalog();
});
document.querySelector('#clear').addEventListener('click', () => {
  selectedFilter = 'all';
  search.value = '';
  categoryPicker.value = '';
  filterCatalog();
  search.focus();
});

function showResume() {
  for (const card of cards.filter(entry => entry.dataset.kind === 'course')) {
    const id = card.dataset.id;
    const key = id === 'az-900' ? 'az900-mission-lab:v1' : 'many-doors:' + id + ':v1';
    try {
      const progress = JSON.parse(localStorage.getItem(key));
      const done = Object.values(progress?.completed ?? {}).filter(Boolean).length;
      const underway = Object.values(progress?.runs ?? {}).some(run => run.started);
      if (done || underway) {
        const action = card.querySelector('.card-action');
        action.textContent = 'Resume course';
        card.querySelector('.catalog-card-link').setAttribute('aria-label', 'Resume course · ' + card.querySelector('h3').textContent.trim());
      }
      if (done) card.querySelector('.progress-caption').textContent = done + (done === 1 ? ' mission completed' : ' missions completed');
    } catch {
      // The catalog remains available when storage is blocked.
    }
  }
}
showResume();
window.addEventListener('pageshow', () => {
  showResume();
  sortCatalog();
  syncSavedCards();
  filterCatalog();
});
