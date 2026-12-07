import { $, numberValue, putRows } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const sizeUnits = {
  bit: 1 / 8, byte: 1, kB: 1000, KiB: 1024, MB: 1e6, MiB: 1024 ** 2,
  GB: 1e9, GiB: 1024 ** 3, TB: 1e12, TiB: 1024 ** 4,
};
const storageFormat = new Intl.NumberFormat(undefined, { maximumSignificantDigits: 10 });
for (const selector of ['#storage-from', '#storage-to']) {
  $(selector).innerHTML = Object.keys(sizeUnits).map(unit => `<option value="${unit}">${unit}</option>`).join('');
}
$('#storage-from').value = 'MB';
$('#storage-to').value = 'MiB';
function updateStorage() {
  const amount = numberValue($('#storage-amount'));
  const from = $('#storage-from').value;
  const to = $('#storage-to').value;
  const bytes = amount * sizeUnits[from];
  const value = bytes / sizeUnits[to];
  const speed = numberValue($('#storage-speed'));
  const details = $('#storage-details');
  if (!Number.isFinite(value)) {
    details.replaceChildren();
    $('#storage-result').value = '—';
    $('#storage-status').textContent = 'Enter a valid nonnegative amount.';
    reportChallenge(null);
    return;
  }
  const transfer = speed > 0 ? bytes * 8 / (speed * 1e6) : null;
  $('#storage-result').value = storageFormat.format(value) + ' ' + to;
  putRows(details, [
    ['Bytes', storageFormat.format(bytes)],
    ['Bits', storageFormat.format(bytes * 8)],
    ['Ideal transfer time', transfer === null ? 'Enter a speed above zero' : storageFormat.format(transfer) + ' seconds'],
  ]);
  $('#storage-status').textContent = $('#storage-speed').validity.valid ? '' : 'Enter a valid nonnegative speed for a transfer estimate.';
  reportChallenge({ amount, from, to, value, transfer });
}
$('#storage-form').addEventListener('input', updateStorage);
$('#storage-form').addEventListener('submit', event => event.preventDefault());
updateStorage();
