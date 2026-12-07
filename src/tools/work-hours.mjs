import { $, $$, numberValue, loadToolData, storeToolData, putRows } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const shiftKey = 'many-doors:shifts:v1';
const shiftContainer = $('#hours-rows');
const shiftExample = [['09:00', '17:00', '30'], ['22:00', '06:30', '30']];
const shiftFields = ['start', 'end', 'pause'];
function shiftMinutes(start, end, pause) {
  const clock = value => {
    if (!/^\d{2}:\d{2}$/.test(value)) return NaN;
    const [hour, minute] = value.split(':').map(Number);
    return hour < 24 && minute < 60 ? hour * 60 + minute : NaN;
  };
  const from = clock(start);
  const to = clock(end);
  const scheduled = to - from + (to < from ? 1440 : 0);
  const paid = scheduled - pause;
  return { paid, scheduled, overnight: to < from };
}
function addShift(values = ['', '', '0']) {
  const row = $('#shift-template').content.firstElementChild.cloneNode(true);
  shiftFields.forEach((field, index) => { $(`[data-shift="${field}"]`, row).value = values[index]; });
  shiftContainer.append(row);
  return row;
}
const hoursLabel = minutes => Math.floor(minutes / 60) + ' h ' + minutes % 60 + ' min';
function updateShifts() {
  const rows = $$('.shift-row', shiftContainer);
  const values = rows.map(row => shiftFields.map(field => $(`[data-shift="${field}"]`, row).value));
  const shifts = rows.map((row, index) => {
    $('[data-remove-shift]', row).disabled = rows.length === 1;
    $('[data-remove-shift]', row).setAttribute('aria-label', 'Remove shift ' + (index + 1));
    return shiftMinutes(values[index][0], values[index][1], numberValue($('[data-shift="pause"]', row)));
  });
  storeToolData(shiftKey, values);
  $('#hours-add').disabled = rows.length >= 14;
  const invalid = shifts.findIndex(shift => !Number.isFinite(shift.paid) || shift.paid < 0);
  const results = $('#hours-results');
  if (invalid !== -1) {
    $('#hours-total').value = '—';
    results.replaceChildren();
    $('#hours-status').textContent = 'Check shift ' + (invalid + 1) + '. Break time must fit inside the shift.';
    reportChallenge(null);
    return;
  }
  const total = shifts.reduce((sum, shift) => sum + shift.paid, 0);
  $('#hours-total').value = hoursLabel(total);
  $('#hours-status').textContent = '';
  putRows(results, [...shifts.map(({ paid, overnight }, index) => ['Shift ' + (index + 1), hoursLabel(paid) + (overnight ? ' · overnight' : '')]),
    ['Decimal hours', (total / 60).toLocaleString(undefined, { maximumFractionDigits: 2 })]]);
  reportChallenge({ total, shifts: shifts.length, overnight: shifts.some(shift => shift.overnight) });
}
function loadShifts(values) {
  shiftContainer.replaceChildren();
  for (const entry of values) addShift(entry);
  updateShifts();
}
$('#hours-form').addEventListener('input', updateShifts);
$('#hours-form').addEventListener('submit', event => event.preventDefault());
$('#hours-add').addEventListener('click', () => {
  const row = addShift();
  updateShifts();
  $('[data-shift="start"]', row).focus();
});
$('#hours-example').addEventListener('click', () => loadShifts(shiftExample));
shiftContainer.addEventListener('click', event => {
  const button = event.target.closest('[data-remove-shift]');
  if (!button || button.disabled) return;
  button.closest('.shift-row').remove();
  updateShifts();
  $('#hours-add').focus();
});
const savedShifts = loadToolData(shiftKey, [['09:00', '17:00', '30']]);
loadShifts(Array.isArray(savedShifts) && savedShifts.length ? savedShifts : [['09:00', '17:00', '30']]);
