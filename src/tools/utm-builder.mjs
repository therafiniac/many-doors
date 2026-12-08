import { $ } from '../app/playground-ui.mjs';
import { copyBrowserText } from '../app/browser-output.mjs';

const form = $('#utm-form');
const result = $('#utm-result');
const status = $('#utm-status');
const copy = $('#utm-copy');

function clear() {
  result.value = '';
  result.hidden = copy.hidden = true;
}
form.addEventListener('input', () => {
  clear();
  status.textContent = 'Select Build campaign URL to apply your changes.';
});
form.addEventListener('submit', event => {
  event.preventDefault();
  clear();
  const values = new FormData(form);
  const url = new URL(values.get('url'));
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
    status.textContent = 'Enter an HTTP or HTTPS website URL without sign-in details.';
    return;
  }
  const fields = ['source', 'medium', 'campaign', 'term', 'content'];
  if (fields.slice(0, 3).some(field => !values.get(field).trim())) {
    status.textContent = 'Enter a source, medium, and campaign.';
    return;
  }
  for (const field of fields) {
    const value = values.get(field).trim();
    if (value) url.searchParams.set('utm_' + field, value);
    else url.searchParams.delete('utm_' + field);
  }
  result.value = url.href;
  result.hidden = copy.hidden = false;
  status.textContent = 'Your campaign URL is ready.';
});
copy.addEventListener('click', async () => {
  const value = result.value;
  const copied = await copyBrowserText(value, result);
  if (value === result.value) status.textContent = copied ? 'Copied.' : 'URL selected. Use your device’s Copy command.';
});
