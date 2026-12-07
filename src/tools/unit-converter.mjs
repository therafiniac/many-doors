import { $, numberValue } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const unitFamilies = {
  length: {
    m: ['Meters', 'm', 1], km: ['Kilometers', 'km', 1000], cm: ['Centimeters', 'cm', .01],
    mi: ['Miles', 'mi', 1609.344], ft: ['Feet', 'ft', .3048], in: ['Inches', 'in', .0254],
  },
  mass: {
    kg: ['Kilograms', 'kg', 1], g: ['Grams', 'g', .001],
    lb: ['Pounds', 'lb', .45359237], oz: ['Ounces', 'oz', .028349523125],
  },
  temperature: { c: ['Celsius', '°C'], f: ['Fahrenheit', '°F'], k: ['Kelvin', 'K'] },
  volume: {
    ml: ['Milliliters', 'mL', 1], l: ['Liters', 'L', 1000], cup: ['US cups', 'US cups', 236.5882365],
    tbsp: ['US tablespoons', 'US tbsp', 14.78676478125], tsp: ['US teaspoons', 'US tsp', 4.92892159375],
  },
};
const unitFormat = new Intl.NumberFormat(undefined, { maximumSignificantDigits: 9 });
let currentConversion = NaN;

function unitBase(amount, family, from) {
  if (family !== 'temperature') return amount * unitFamilies[family][from][2];
  if (from === 'f') return (amount - 32) * 5 / 9 + 273.15;
  if (from === 'c') return amount + 273.15;
  return amount;
}
function fromUnitBase(base, family, to) {
  if (family !== 'temperature') return base / unitFamilies[family][to][2];
  if (to === 'f') return (base - 273.15) * 9 / 5 + 32;
  if (to === 'c') return base - 273.15;
  return base;
}
function unitsChanged() {
  const options = Object.entries(unitFamilies[$('#unit-family').value]);
  const html = options.map(([id, [label]]) => `<option value="${id}">${label}</option>`).join('');
  $('#unit-from').innerHTML = html;
  $('#unit-to').innerHTML = html;
  $('#unit-to').value = options[1][0];
  updateConverter();
}
function updateConverter() {
  const family = $('#unit-family').value;
  const units = unitFamilies[family];
  const amount = numberValue($('#unit-amount'));
  const from = $('#unit-from').value;
  const to = $('#unit-to').value;
  const base = unitBase(amount, family, from);
  const belowMinimum = family === 'temperature' ? base < -1e-9 : amount < 0;
  const invalid = !Number.isFinite(base) || Math.abs(amount) > 1e12 || belowMinimum;
  const comparison = $('#unit-comparison');
  comparison.replaceChildren();
  if (invalid) {
    $('#unit-result').value = '—';
    $('#unit-message').textContent = belowMinimum ?
      (family === 'temperature' ? 'Temperature must be at or above absolute zero.' : 'Enter a nonnegative amount.') :
      'Enter a finite amount up to 1 trillion.';
    currentConversion = NaN;
    reportChallenge(null);
    return;
  }
  const output = key => fromUnitBase(Math.max(0, base), family, key);
  const show = key => unitFormat.format(output(key)) + ' ' + units[key][1];
  currentConversion = output(to);
  $('#unit-result').value = show(to);
  $('#unit-message').textContent = '';
  for (const [key, [label]] of Object.entries(units)) {
    if (key === to) continue;
    const row = document.createElement('div');
    const name = document.createElement('dt');
    const value = document.createElement('dd');
    name.textContent = label;
    value.textContent = show(key);
    row.append(name, value);
    comparison.append(row);
  }
  reportChallenge({ amount, from, to });
}
$('#unit-form').addEventListener('input', event => {
  if (event.target.id === 'unit-family') unitsChanged();
  else updateConverter();
});
$('#unit-form').addEventListener('submit', event => event.preventDefault());
$('#unit-swap').addEventListener('click', () => {
  const from = $('#unit-from');
  const to = $('#unit-to');
  [from.value, to.value] = [to.value, from.value];
  if (Number.isFinite(currentConversion)) $('#unit-amount').value = String(Number(currentConversion.toPrecision(13)));
  updateConverter();
});
unitsChanged();
