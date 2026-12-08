import { createSearchIndex, searchCatalog } from './catalog-search.mjs';
import { setupCatalogSuggestions } from './catalog-suggestions.mjs';

const search = document.querySelector('#search');
const filters = [...document.querySelectorAll('[data-filter]')];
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
const empty = document.querySelector('#empty');
const emptyTitle = document.querySelector('#empty-title');
const emptyMessage = document.querySelector('#empty-message');
const clearFilters = document.querySelector('#clear');
const resultsCount = document.querySelector('#results-count');
const categoryPicker = document.querySelector('#catalog-category');
const categoryControl = document.querySelector('#catalog-category-control');
const sortPicker = document.querySelector('#catalog-sort');
const more = document.querySelector('#catalog-more');
const showMore = document.querySelector('#show-more');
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
const views = new Map([['tools', 'tool'], ['courses', 'course'], ['all', 'all'], ['playgrounds', 'playground'], ['saved', 'saved']]);
let browseView = views.get(new URLSearchParams(location.search).get('view')) ?? 'tool';
let selectedFilter = browseView;
let searching = false;
let pageSize = cardsPerBatch();
let batches = 1;
let orderedCards = cards;

function cardsPerBatch() {
  const columns = Number(getComputedStyle(grid).getPropertyValue('--catalog-columns')) || 1;
  return columns * Math.ceil(8 / columns);
}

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

function matchesView(card) {
  if (selectedFilter === 'saved') return isSaved(card.dataset.id);
  return selectedFilter === 'all' || selectedFilter === card.dataset.type;
}

function matchesFilters(card) {
  return matchesView(card) && (!categoryPicker.value || categoryPicker.value === card.dataset.category);
}

function filterCatalog() {
  const query = search.value.trim();
  categoryControl.hidden = selectedFilter !== 'tool';
  if (categoryControl.hidden) categoryPicker.value = '';
  const matches = (query ? resultsFor(query) : cards).filter(matchesFilters);
  const compare = sortComparators[sortPicker.value];
  if (compare) matches.sort(compare);

  const displayed = matches.slice(0, pageSize * batches);
  const visible = new Set(displayed);
  for (const card of cards) card.hidden = !visible.has(card);
  const matched = new Set(matches);
  const nextOrder = [...matches, ...cards.filter(card => !matched.has(card))];
  if (nextOrder.some((card, index) => card !== orderedCards[index])) {
    const focus = document.activeElement;
    grid.append(...nextOrder);
    if (visible.has(focus?.closest('.catalog-card'))) focus.focus({ preventScroll: true });
    orderedCards = nextOrder;
  }

  const count = matches.length;
  const nothingSaved = selectedFilter === 'saved' && !cards.some(matchesView);
  empty.hidden = count !== 0;
  emptyTitle.textContent = nothingSaved ? 'Nothing saved yet' : 'No results found';
  emptyMessage.textContent = nothingSaved ? 'Use the star on a card to save it here.' : 'Try another search or clear the filters.';
  clearFilters.hidden = nothingSaved;
  more.hidden = displayed.length === count;
  resultsCount.textContent = displayed.length < count ? displayed.length + ' of ' + count + ' results'
    : count + (count === 1 ? ' result' : ' results');
  sortPicker.options[0].textContent = query ? 'Best match' : 'Featured first';
  sortPicker.disabled = count < 2;
  for (const filter of filters) filter.setAttribute('aria-pressed', String(filter.dataset.filter === selectedFilter));
  return displayed;
}

function restartResults() {
  batches = 1;
  filterCatalog();
}

function syncSearchView() {
  const hasQuery = Boolean(search.value.trim());
  if (hasQuery === searching) return;
  searching = hasQuery;
  selectedFilter = searching && browseView !== 'saved' ? 'all' : browseView;
}

search.addEventListener('input', () => {
  syncSearchView();
  restartResults();
});
const resetSuggestions = setupCatalogSuggestions(search, query => resultsFor(query).filter(matchesFilters));
sortPicker.addEventListener('change', restartResults);
categoryPicker.addEventListener('change', () => {
  resetSuggestions();
  restartResults();
});
showMore.addEventListener('click', () => {
  const firstNew = pageSize * batches;
  batches++;
  filterCatalog()[firstNew]?.querySelector('.catalog-card-link').focus();
});
window.addEventListener('storage', event => {
  if (event.key !== null && !event.key.startsWith(savedPrefix)) return;
  syncSavedCards();
  filterCatalog();
});
for (const filter of filters) {
  filter.addEventListener('click', () => {
    if (selectedFilter === filter.dataset.filter) return;
    selectedFilter = filter.dataset.filter;
    if (!searching || selectedFilter !== 'all') browseView = selectedFilter;
    categoryPicker.value = '';
    resetSuggestions();
    restartResults();
  });
}
function resetFilters() {
  search.value = '';
  syncSearchView();
  selectedFilter = browseView;
  categoryPicker.value = '';
  sortPicker.value = 'default';
  resetSuggestions();
  restartResults();
}

document.querySelector('#browse-tools').addEventListener('click', () => {
  browseView = 'tool';
  resetFilters();
});
document.querySelector('#browse-courses').addEventListener('click', () => {
  browseView = 'course';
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
new ResizeObserver(() => {
  const next = cardsPerBatch();
  if (next === pageSize) return;
  pageSize = next;
  filterCatalog();
}).observe(grid);
window.addEventListener('pageshow', () => {
  showResume();
  syncSearchView();
  syncSavedCards();
  filterCatalog();
});
