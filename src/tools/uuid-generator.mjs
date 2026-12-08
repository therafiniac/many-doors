import { $ } from '../app/playground-ui.mjs';
import { copyBrowserText, downloadBrowserFile } from '../app/browser-output.mjs';

const form = $('#uuid-form');
const result = $('#uuid-result');
const status = $('#uuid-status');
const copy = $('#uuid-copy');
const download = $('#uuid-download');

function generateUuid() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const count = Number(new FormData(form).get('count'));
  result.value = Array.from({ length: count }, generateUuid).join('\n');
  result.hidden = copy.hidden = download.hidden = false;
  status.textContent = count === 1 ? 'Generated 1 UUID.' : 'Generated ' + count + ' UUIDs.';
});
copy.addEventListener('click', async () => {
  const value = result.value;
  const copied = await copyBrowserText(value, result);
  if (value === result.value) status.textContent = copied ? 'Copied.' : 'UUIDs selected. Use your device’s Copy command.';
});
download.addEventListener('click', () => downloadBrowserFile('uuids.txt', result.value + '\n'));
