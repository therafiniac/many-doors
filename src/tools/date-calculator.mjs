import { $, numberValue, putRows } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const dateForm = $('#dates-form');
const dayMs = 86_400_000;
const dateISO = day => new Date(day * dayMs).toISOString().slice(0, 10);
const dateLabel = new Intl.DateTimeFormat(undefined, { dateStyle: 'full', timeZone: 'UTC' });
const isoDay = field => field.validity.valid && field.value ? Date.parse(field.value + 'T00:00:00Z') / dayMs : NaN;
const today = new Date();
const initialDay = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / dayMs;
$('#dates-start').value = dateISO(initialDay);
$('#dates-end').value = dateISO(initialDay + 7);

function weekdayCount(first, count) {
  let weekdays = Math.floor(count / 7) * 5;
  const weekday = new Date(first * dayMs).getUTCDay();
  for (let index = 0; index < count % 7; index++) {
    const day = (weekday + index) % 7;
    if (day > 0 && day < 6) weekdays++;
  }
  return weekdays;
}
function updateDates() {
  const adding = $('#dates-mode').value === 'offset';
  $('#dates-offset-row').hidden = !adding;
  $('#dates-end-row').hidden = adding;
  $('#dates-inclusive-row').hidden = adding;
  const start = isoDay($('#dates-start'));
  const end = isoDay($('#dates-end'));
  const days = numberValue($('#dates-offset'));
  const weeks = numberValue($('#dates-weeks'));
  const total = days + 7 * weeks;
  const result = $('#dates-result');
  const details = $('#dates-details');
  $('#dates-status').textContent = '';
  const candidate = new Date((start + total) * dayMs);
  if (!Number.isFinite(start) || (adding ? !Number.isFinite(candidate.getTime()) : !Number.isFinite(end))) {
    result.value = '—';
    details.replaceChildren();
    $('#dates-status').textContent = 'Enter a valid date and whole numbers for any offset.';
    reportChallenge(null);
    return;
  }
  if (adding) {
    result.value = dateLabel.format(candidate);
    const iso = candidate.toISOString().split('T')[0];
    putRows(details, [['Calendar date', iso], ['Days moved', String(total)]]);
    reportChallenge({ adding, total, result: iso });
    return;
  }
  const inclusive = $('#dates-inclusive').checked;
  const count = Math.abs(end - start) + Number(inclusive);
  const weekdays = weekdayCount(Math.min(start, end), count);
  result.value = count + (count === 1 ? ' day' : ' days');
  putRows(details, [['Weekdays', String(weekdays)], ['Weeks and days', Math.floor(count / 7) + ' weeks, ' + count % 7 + ' days']]);
  if (end < start) $('#dates-status').textContent = 'The ending date is earlier. The result shows the distance between them.';
  reportChallenge({ adding, count, weekdays, inclusive });
}
dateForm.addEventListener('input', updateDates);
dateForm.addEventListener('submit', event => event.preventDefault());
updateDates();
