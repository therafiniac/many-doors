import { $, numberValue, putRows } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const durationUnits = { milliseconds: .001, seconds: 1, minutes: 60, hours: 3600, days: 86400, weeks: 604800 };
const durationFormat = new Intl.NumberFormat(undefined, { maximumSignificantDigits: 10 });
for (const selector of ['#duration-from', '#duration-to']) {
  $(selector).innerHTML = Object.keys(durationUnits).map(unit => `<option value="${unit}">${unit}</option>`).join('');
}
$('#duration-from').value = 'minutes';
$('#duration-to').value = 'hours';
function durationClock(seconds) {
  let whole = Math.floor(seconds);
  let milliseconds = Math.round((seconds - whole) * 1000);
  if (milliseconds === 1000) { whole++; milliseconds = 0; }
  const pad = value => String(value).padStart(2, '0');
  return Math.floor(whole / 3600) + ':' + pad(Math.floor(whole / 60) % 60) + ':' + pad(whole % 60) +
    (milliseconds ? '.' + String(milliseconds).padStart(3, '0') : '');
}
function convertDuration() {
  const from = $('#duration-from').value;
  const to = $('#duration-to').value;
  const amount = numberValue($('#duration-amount'));
  const seconds = amount * durationUnits[from];
  const result = $('#duration-result');
  const details = $('#duration-details');
  if (!Number.isFinite(seconds)) {
    result.value = '—';
    details.replaceChildren();
    $('#duration-status').textContent = 'Enter a valid nonnegative amount.';
    reportChallenge(null);
    return;
  }
  const converted = seconds / durationUnits[to];
  result.value = durationFormat.format(converted) + ' ' + (converted === 1 ? to.slice(0, -1) : to);
  putRows(details, [['Clock duration', durationClock(seconds)], ['Seconds', durationFormat.format(seconds)]]);
  $('#duration-status').textContent = '';
  reportChallenge({ amount, from, to, seconds });
}
$('#duration-form').addEventListener('input', convertDuration);
$('#duration-form').addEventListener('submit', event => event.preventDefault());
convertDuration();
