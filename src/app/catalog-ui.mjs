import { createSearchIndex, searchCatalog } from './catalog-search.mjs';
import { setupCatalogSuggestions } from './catalog-suggestions.mjs';

const search = document.querySelector('#search');
const filters = [...document.querySelectorAll('[data-filter]')];
const topicFilters = new Map(filters.filter(button => button.dataset.topicCategories)
  .map(button => [button.dataset.filter, new Set(JSON.parse(button.dataset.topicCategories))]));
const grid = document.querySelector('#cards');
const cards = [...grid.querySelectorAll('[data-kind]')];
const index = createSearchIndex(cards);
let lastQuery = '';
let lastResults = [];
function resultsFor(query) {
  if (query !== lastQuery) {
    lastQuery = query;
    lastResults = searchCatalog(index, query);
  }
  return lastResults;
}
const resetSuggestions = setupCatalogSuggestions(search, resultsFor);
const empty = document.querySelector('#empty');
const emptyTitle = document.querySelector('#empty-title');
const emptyMessage = document.querySelector('#empty-message');
const clearFilters = document.querySelector('#clear');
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
const filterLabels = { tool: 'tool', course: 'course', saved: 'saved item' };
let selectedFilter = new URLSearchParams(location.search).get('view') === 'courses' ? 'course' : 'tool';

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
  const query = search.value.trim();
  const matches = query ? new Set(resultsFor(query)) : null;
  const topic = topicFilters.get(selectedFilter);
  const available = new Set(cards.filter(card => {
    if (selectedFilter === 'saved') return isSaved(card.dataset.id);
    if (topic) return card.dataset.kind === 'tool' && topic.has(card.dataset.category);
    return card.dataset.kind === selectedFilter;
  }));
  const categories = new Set([...available].map(card => card.dataset.category));
  for (const option of categoryPicker.options) {
    if (option.value) option.hidden = option.disabled = !categories.has(option.value);
  }
  if (!categories.has(categoryPicker.value)) categoryPicker.value = '';

  let count = 0;
  for (const card of cards) {
    card.hidden = !available.has(card) || Boolean(categoryPicker.value && card.dataset.category !== categoryPicker.value)
      || Boolean(matches && !matches.has(card));
    if (!card.hidden) count++;
  }
  const label = filterLabels[selectedFilter] ?? 'tool';
  const nothingSaved = selectedFilter === 'saved' && available.size === 0;
  empty.hidden = count !== 0;
  emptyTitle.textContent = nothingSaved ? 'Nothing saved yet' : 'No ' + label + 's found';
  emptyMessage.textContent = nothingSaved ? 'Use the star on a tool or course to save it here.' : 'Try another search or clear the filters.';
  clearFilters.hidden = nothingSaved;
  resultsCount.textContent = count + ' ' + label + (count === 1 ? ' found' : 's found');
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
  filter.addEventListener('click', () => {
    selectedFilter = filter.dataset.filter;
    categoryPicker.value = '';
    filterCatalog();
  });
}
function resetFilters() {
  search.value = '';
  categoryPicker.value = '';
  resetSuggestions();
  filterCatalog();
}

document.querySelector('#browse-tools').addEventListener('click', () => {
  selectedFilter = 'tool';
  resetFilters();
});
document.querySelector('#browse-courses').addEventListener('click', () => {
  selectedFilter = 'course';
  resetFilters();
});
clearFilters.addEventListener('click', () => {
  resetFilters();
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
filterCatalog();
window.addEventListener('pageshow', () => {
  showResume();
  sortCatalog();
  syncSavedCards();
  filterCatalog();
});
