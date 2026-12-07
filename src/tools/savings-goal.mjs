import { $, numberValue, formatMoney, putRows } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

function updateSavings() {
  const values = ['target', 'current', 'monthly', 'months'].map(id => numberValue($('#savings-' + id)));
  const currency = $('#savings-currency').value;
  const invalid = !values.every(Number.isFinite);
  const results = $('#savings-results');
  const meter = $('#savings-progress');
  meter.hidden = invalid;
  if (invalid) {
    $('#savings-left').value = '—';
    $('#savings-status').textContent = 'Enter valid amounts and a positive whole number of months.';
    results.replaceChildren();
    reportChallenge(null);
    return;
  }
  const [target, current, monthly] = values.slice(0, 3).map(value => Math.round(value * 100));
  const months = values[3];
  const left = Math.max(0, target - current);
  const duration = left === 0 ? 0 : monthly ? Math.ceil(left / monthly) : null;
  const required = Math.ceil(left / months);
  const money = value => formatMoney(value, currency);
  $('#savings-left').value = money(left);
  meter.value = Math.min(1, current / target);
  putRows(results, [['Months at this contribution', duration === null ? 'No monthly contribution' : String(duration)],
    ['Monthly amount for ' + months + ' months', money(required)],
    ['Saved after ' + months + ' months', money(current + months * monthly)]]);
  $('#savings-status').textContent = left === 0 ? 'The goal amount is already covered.' : '';
  reportChallenge({ target, current, monthly, months, duration, required });
}
$('#savings-form').addEventListener('input', updateSavings);
$('#savings-form').addEventListener('submit', event => event.preventDefault());
updateSavings();
