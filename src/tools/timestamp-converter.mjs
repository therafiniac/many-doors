import { $, putRows } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

function updateTimestamp() {
  const mode = $('#timestamp-mode').value;
  const fromNumber = mode === 'from';
  $('#timestamp-numeric').hidden = !fromNumber;
  $('#timestamp-date-row').hidden = fromNumber;
  const entered = $('#timestamp-input').value.trim();
  const unit = Number($('#timestamp-unit').value);
  const dateInput = $('#timestamp-date');
  const epoch = fromNumber
    ? /^[+-]?\d+$/.test(entered) ? Number(entered) * unit : NaN
    : dateInput.validity.valid && dateInput.value ? Date.parse(dateInput.value + 'Z') : NaN;
  const date = new Date(epoch);
  const details = $('#timestamp-details');
  if (!Number.isSafeInteger(epoch) || !Number.isFinite(date.getTime())) {
    details.replaceChildren();
    $('#timestamp-result').value = '—';
    $('#timestamp-status').textContent = 'Enter a whole-number timestamp or a UTC date supported by this browser.';
    reportChallenge(null);
    return;
  }
  const utc = date.toISOString();
  $('#timestamp-result').value = fromNumber ? utc : (epoch / 1000) + ' seconds';
  putRows(details, [
    ['UTC date', utc], ['Unix seconds', String(epoch / 1000)], ['Unix milliseconds', String(epoch)],
  ]);
  $('#timestamp-status').textContent = '';
  reportChallenge({ mode, epoch, unit });
}
$('#timestamp-form').addEventListener('input', updateTimestamp);
$('#timestamp-form').addEventListener('submit', event => event.preventDefault());
updateTimestamp();
