import { $, putRows } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const romanValues = [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
function toRoman(number) {
  if (!Number.isInteger(number) || number < 1 || number > 3999) return null;
  let output = '';
  for (const [value, symbol] of romanValues) {
    const count = Math.floor(number / value);
    output += symbol.repeat(count);
    number %= value;
  }
  return output;
}
function fromRoman(text) {
  let remaining = text;
  let number = 0;
  for (const [value, symbol] of romanValues) {
    while (remaining.startsWith(symbol)) {
      number += value;
      remaining = remaining.slice(symbol.length);
    }
  }
  return !remaining && toRoman(number) === text ? number : null;
}
function updateRoman() {
  const mode = $('#roman-mode').value;
  const fromNumeral = mode === 'from';
  const input = $('#roman-input').value.trim().toUpperCase();
  const number = fromNumeral ? fromRoman(input) : /^\d+$/.test(input) ? Number(input) : null;
  const roman = toRoman(number);
  const details = $('#roman-details');
  if (!roman) {
    details.replaceChildren();
    $('#roman-result').value = '—';
    $('#roman-status').textContent = 'Enter a number from 1 to 3,999 or a canonical Roman numeral such as XIV.';
    reportChallenge(null);
    return;
  }
  $('#roman-result').value = fromNumeral ? String(number) : roman;
  putRows(details, [['Decimal number', String(number)], ['Roman numeral', roman]]);
  $('#roman-status').textContent = '';
  reportChallenge({ mode, number });
}
$('#roman-form').addEventListener('input', updateRoman);
$('#roman-form').addEventListener('submit', event => event.preventDefault());
updateRoman();
