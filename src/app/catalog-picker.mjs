const chevron = '<svg class="catalog-picker-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>';
const icons = {
  'catalog-category': '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 2.5h4v4h-4zM9.5 2.5h4v4h-4zM2.5 9.5h4v4h-4zM9.5 9.5h4v4h-4z"/></svg>',
  'catalog-sort': '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 4h11m-11 4h8m-8 4h5"/></svg>',
};

export function enhanceCatalogPicker(select) {
  const container = select.parentElement;
  const button = document.createElement('button');
  const menu = document.createElement('div');
  const labelId = select.getAttribute('aria-labelledby');
  const valueId = select.id + '-value';
  button.className = 'catalog-picker-trigger';
  button.type = 'button';
  button.setAttribute('role', 'combobox');
  button.setAttribute('aria-labelledby', labelId + ' ' + valueId);
  button.setAttribute('aria-expanded', 'false');
  button.innerHTML = icons[select.id] + '<span></span>' + chevron;
  const value = button.querySelector('span');
  value.id = valueId;
  menu.className = 'catalog-picker-options';
  menu.id = select.id + '-options';
  menu.hidden = true;
  menu.setAttribute('role', 'listbox');
  menu.setAttribute('aria-labelledby', labelId);
  button.setAttribute('aria-controls', menu.id);

  const rows = [];
  for (const item of select.children) {
    let group = menu;
    if (item.tagName === 'OPTGROUP') {
      group = document.createElement('div');
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', item.label);
      const heading = document.createElement('div');
      heading.className = 'catalog-picker-group';
      heading.setAttribute('aria-hidden', 'true');
      heading.textContent = item.label;
      group.append(heading);
      menu.append(group);
    }
    for (const option of item.tagName === 'OPTION' ? [item] : item.children) {
      const row = document.createElement('div');
      row.setAttribute('role', 'option');
      row.id = menu.id + '-' + rows.length;
      row.dataset.index = rows.length;
      rows.push({ row, option });
      group.append(row);
    }
  }

  let active = -1;
  let typed = '';
  let lastKeyTime = 0;

  function placeMenu() {
    const bounds = button.getBoundingClientRect();
    const above = bounds.top - 12;
    const below = document.documentElement.clientHeight - bounds.bottom - 12;
    const roomNeeded = Math.min(280, menu.scrollHeight);
    const opensAbove = below < roomNeeded && above > below;
    container.classList.toggle('catalog-picker-above', opensAbove);
    menu.style.setProperty('--picker-room', Math.max(0, opensAbove ? above : below) + 'px');
  }

  function setActive(index) {
    rows[active]?.row.classList.remove('is-active');
    active = Math.max(0, Math.min(rows.length - 1, index));
    const row = rows[active].row;
    row.classList.add('is-active');
    button.setAttribute('aria-activedescendant', row.id);
    const bounds = row.getBoundingClientRect();
    const viewport = menu.getBoundingClientRect();
    if (bounds.top < viewport.top) menu.scrollTop += bounds.top - viewport.top;
    if (bounds.bottom > viewport.bottom) menu.scrollTop += bounds.bottom - viewport.bottom;
  }

  function open() {
    menu.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    placeMenu();
    setActive(select.selectedIndex);
    window.addEventListener('resize', placeMenu);
    window.addEventListener('scroll', placeMenu, { passive: true });
  }

  function close() {
    if (menu.hidden) return;
    menu.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    button.removeAttribute('aria-activedescendant');
    rows[active]?.row.classList.remove('is-active');
    active = -1;
    typed = '';
    window.removeEventListener('resize', placeMenu);
    window.removeEventListener('scroll', placeMenu);
  }

  function commit(index) {
    close();
    if (index === select.selectedIndex) return;
    select.selectedIndex = index;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function typeAhead(key) {
    const now = performance.now();
    const letter = key.toLocaleLowerCase();
    typed = now - lastKeyTime > 650 ? letter : typed + letter;
    lastKeyTime = now;
    const repeat = [...typed].every(character => character === letter);
    const prefix = repeat ? letter : typed;
    const first = repeat ? active + 1 : 0;
    for (let offset = 0; offset < rows.length; offset++) {
      const index = (first + offset) % rows.length;
      if (rows[index].option.label.toLocaleLowerCase().startsWith(prefix)) {
        setActive(index);
        break;
      }
    }
  }

  function sync() {
    value.textContent = select.selectedOptions[0]?.label ?? '';
    button.disabled = select.disabled;
    for (const { row, option } of rows) {
      if (row.textContent !== option.label) row.textContent = option.label;
      row.setAttribute('aria-selected', String(option.selected));
    }
    if (button.disabled || container.hidden) close();
  }

  button.addEventListener('click', () => menu.hidden ? open() : close());
  button.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || (event.altKey && !['ArrowUp', 'ArrowDown'].includes(event.key))) return;
    const { key } = event;
    const wasOpen = !menu.hidden;
    if (key === 'Tab') {
      if (wasOpen) commit(active);
      return;
    }
    if (key === 'Escape') {
      if (wasOpen) {
        event.preventDefault();
        event.stopPropagation();
        close();
      }
      return;
    }
    if (key.length !== 1 && !['Enter', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].includes(key)) return;
    event.preventDefault();
    if (!wasOpen) open();
    switch (key) {
      case 'Enter':
      case ' ':
        if (wasOpen) commit(active);
        break;
      case 'ArrowDown':
        if (wasOpen && !event.altKey) setActive(active + 1);
        break;
      case 'ArrowUp':
        if (wasOpen && event.altKey) commit(active);
        else setActive(wasOpen ? active - 1 : 0);
        break;
      case 'Home': setActive(0); break;
      case 'End': setActive(rows.length - 1); break;
      case 'PageUp': setActive(active - 10); break;
      case 'PageDown': setActive(active + 10); break;
      default: typeAhead(key);
    }
  });

  menu.addEventListener('mousedown', event => {
    if (event.target.closest('[role="option"]')) event.preventDefault();
  });
  menu.addEventListener('click', event => {
    const row = event.target.closest('[role="option"]');
    if (row) commit(Number(row.dataset.index));
  });
  document.addEventListener('pointerdown', event => {
    if (!container.contains(event.target)) close();
  });
  button.addEventListener('blur', event => {
    if (event.relatedTarget && !container.contains(event.relatedTarget)) close();
  });
  select.hidden = true;
  container.append(button, menu);
  sync();
  return sync;
}
