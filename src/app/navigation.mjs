import { rememberExperience } from './recent-experiences.mjs';

rememberExperience(document.body.dataset.experience);
window.addEventListener('pageshow', event => {
  if (event.persisted) rememberExperience(document.body.dataset.experience);
});

function setupMobileNavigation() {
  const toggle = document.querySelector('#site-nav-toggle');
  const links = document.querySelector('#site-navigation');
  if (!toggle || !links) return;
  const mobile = matchMedia('(max-width: 820px)');

  function setExpanded(expanded) {
    toggle.setAttribute('aria-expanded', String(expanded));
  }

  toggle.addEventListener('click', () => setExpanded(toggle.getAttribute('aria-expanded') !== 'true'));
  toggle.closest('header').addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !mobile.matches || toggle.getAttribute('aria-expanded') !== 'true') return;
    event.preventDefault();
    setExpanded(false);
    toggle.focus();
  });
  links.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!mobile.matches || !link || link.matches('[data-tool-menu]') || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    setExpanded(false);
    toggle.focus({ preventScroll: true });
  });
  mobile.addEventListener('change', () => {
    setExpanded(false);
    if (mobile.matches && links.contains(document.activeElement)) toggle.focus();
  });
  toggle.hidden = false;
}

function setupToolMenu(menu) {
  if (!menu || typeof menu.showModal !== 'function') return;
  const search = menu.querySelector('#tool-menu-search');
  const close = menu.querySelector('#tool-menu-close');
  const results = menu.querySelector('#tool-menu-results');
  const list = menu.querySelector('#tool-menu-groups');
  const categories = [...menu.querySelectorAll('[data-menu-category]')];
  const groups = [...menu.querySelectorAll('[data-menu-family]')].map(group => ({
    element: group,
    id: group.dataset.menuFamily,
    count: group.querySelector('h3 small'),
    entries: [...group.querySelectorAll('[data-menu-search]')],
  }));
  let selected = 'all';
  let opener;

  function updateMenu() {
    const words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const visible = [];
    for (const group of groups) {
      const active = selected === 'all' || selected === group.id;
      let count = 0;
      for (const entry of group.entries) {
        entry.hidden = !active || !words.every(word => entry.dataset.menuSearch.includes(word));
        if (!entry.hidden) {
          count++;
          visible.push(entry);
        }
      }
      group.element.hidden = count === 0;
      group.count.textContent = String(count);
    }
    for (const button of categories) button.setAttribute('aria-pressed', String(button.dataset.menuCategory === selected));
    list.classList.toggle('one-family', selected !== 'all');
    menu.querySelector('#tool-menu-empty').hidden = visible.length !== 0;
    menu.querySelector('#tool-menu-count').textContent = visible.length + (visible.length === 1 ? ' experience' : ' experiences');
    results.scrollTop = 0;
    return visible;
  }

  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-tool-menu]');
    if (!trigger || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (menu.open) return;
    opener = trigger;
    opener.setAttribute('aria-expanded', 'true');
    menu.showModal();
    document.documentElement.classList.add('tool-menu-open');
    close.focus();
  });
  close.addEventListener('click', () => menu.close());
  menu.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (link && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      menu.close();
      return;
    }
    if (event.target !== menu) return;
    const { left, top, right, bottom } = menu.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) menu.close();
  });
  menu.addEventListener('close', () => {
    document.documentElement.classList.remove('tool-menu-open');
    opener?.setAttribute('aria-expanded', 'false');
    const nextFocus = opener?.isConnected ? opener : document.querySelector('[data-tool-menu]');
    nextFocus?.focus({ preventScroll: true });
    opener = null;
  });
  for (const button of categories) button.addEventListener('click', () => {
    selected = button.dataset.menuCategory;
    search.value = '';
    updateMenu();
  });
  search.addEventListener('input', () => {
    selected = 'all';
    updateMenu();
  });
  menu.querySelector('#tool-menu-form').addEventListener('submit', event => {
    event.preventDefault();
    const visible = updateMenu();
    if (visible.length === 1) visible[0].querySelector('a').click();
  });
}
setupMobileNavigation();
setupToolMenu(document.querySelector('#tool-menu'));
