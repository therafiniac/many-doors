const form = document.querySelector('#collection-search-form');
const search = document.querySelector('#collection-search');
const count = document.querySelector('#collections-count');
const empty = document.querySelector('#collection-empty');
const topics = [...document.querySelectorAll('[data-collection-topic]')].map(section => ({
  section,
  link: document.querySelector('[data-topic-link="' + section.id + '"]'),
  cards: [...section.querySelectorAll('[data-collection-search]')],
}));

function filterCollections() {
  const terms = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  let matches = 0;
  for (const { section, link, cards } of topics) {
    let topicCount = 0;
    for (const card of cards) {
      card.hidden = !terms.every(term => card.dataset.collectionSearch.toLowerCase().includes(term));
      if (!card.hidden) topicCount++;
    }
    link.hidden = section.hidden = topicCount === 0;
    matches += topicCount;
  }
  count.textContent = matches + (matches === 1 ? ' collection' : ' collections');
  empty.hidden = Boolean(matches);
}
form.addEventListener('submit', event => event.preventDefault());
search.addEventListener('input', filterCollections);
document.querySelector('#collection-reset').addEventListener('click', () => {
  search.value = '';
  filterCollections();
  search.focus();
});
window.addEventListener('pageshow', filterCollections);
form.hidden = false;
filterCollections();
