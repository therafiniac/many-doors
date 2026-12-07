const indexInput = document.querySelector('#directory-search');
const indexGroups = [...document.querySelectorAll('[data-directory-group]')];
const indexEntries = [...document.querySelectorAll('[data-directory-id]')];
function filterIndex() {
  const words = indexInput.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const visible = [];
  for (const entry of indexEntries) {
    const name = entry.dataset.directorySearch.toLowerCase();
    entry.hidden = !words.every(word => name.includes(word));
    if (!entry.hidden) visible.push(entry);
  }
  for (const group of indexGroups) {
    const count = group.querySelectorAll('[data-directory-id]:not([hidden])').length;
    group.querySelector('small').textContent = count;
    group.hidden = count === 0;
  }
  document.querySelector('#directory-count').textContent = visible.length + (visible.length === 1 ? ' experience' : ' experiences');
  document.querySelector('#directory-empty').hidden = visible.length !== 0;
  return visible;
}
indexInput.addEventListener('input', filterIndex);
document.querySelector('#directory-form').addEventListener('submit', event => {
  event.preventDefault();
  const visible = filterIndex();
  if (visible.length === 1) visible[0].querySelector('a').click();
});
window.addEventListener('pageshow', filterIndex);
