export function setupCatalogSuggestions(search, resultsFor) {
  const wrapper = document.querySelector('#catalog-search');
  const list = document.querySelector('#catalog-suggestions');
  const feedback = document.querySelector('#catalog-search-feedback');
  const clear = document.querySelector('#catalog-search-clear');
  let suggestions = [];
  let active = -1;

  function close() {
    list.hidden = true;
    search.setAttribute('aria-expanded', 'false');
    search.removeAttribute('aria-activedescendant');
    active = -1;
  }

  function render() {
    close();
    const query = search.value.trim();
    clear.hidden = !search.value;
    suggestions = query.length >= 2 ? resultsFor(query).slice(0, 6) : [];
    feedback.textContent = query.length >= 2
      ? suggestions.length ? suggestions.length + ' suggestions available.' : 'No matching results.'
      : '';
    list.replaceChildren(...suggestions.map((card, index) => {
      const link = document.createElement('a');
      link.href = card.querySelector('.catalog-card-link').href;
      link.id = 'catalog-suggestion-' + index;
      link.tabIndex = -1;
      link.setAttribute('role', 'option');
      link.setAttribute('aria-selected', 'false');
      const title = document.createElement('strong');
      title.textContent = card.querySelector('h3').textContent.trim();
      const meta = document.createElement('small');
      const type = card.dataset.type;
      meta.textContent = (type === 'tool' ? '' : type[0].toUpperCase() + type.slice(1) + ' · ') + card.dataset.category;
      link.append(title, meta);
      return link;
    }));
    if (suggestions.length) {
      list.hidden = false;
      search.setAttribute('aria-expanded', 'true');
    }
  }

  function select(index) {
    active = index;
    for (const [position, option] of [...list.children].entries()) {
      option.setAttribute('aria-selected', String(position === active));
    }
    const option = list.children[active];
    search.setAttribute('aria-activedescendant', option.id);
    option.scrollIntoView({ block: 'nearest' });
  }

  search.addEventListener('input', render);
  search.addEventListener('focus', render);
  search.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Escape' && !list.hidden) {
      event.preventDefault();
      close();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (list.hidden) render();
      if (list.hidden) return;
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      select(active === -1 && step < 0 ? suggestions.length - 1 : (active + step + suggestions.length) % suggestions.length);
    } else if (event.key === 'Enter' && !list.hidden && suggestions.length) {
      event.preventDefault();
      list.children[active < 0 ? 0 : active].click();
    }
  });
  list.addEventListener('mousedown', event => event.preventDefault());
  wrapper.addEventListener('focusout', event => {
    if (event.relatedTarget && !wrapper.contains(event.relatedTarget)) close();
  });
  document.addEventListener('click', event => {
    if (!wrapper.contains(event.target)) close();
  });
  clear.addEventListener('click', () => {
    search.value = '';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    search.focus();
  });

  return function resetSuggestions() {
    clear.hidden = !search.value;
    feedback.textContent = '';
    close();
  };
}
