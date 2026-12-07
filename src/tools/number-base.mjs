import { $, putRows } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const baseLabels = { 2: 'Binary', 8: 'Octal', 10: 'Decimal', 16: 'Hexadecimal' };
function exactInteger(source, radix) {
  const input = source.trim().toLowerCase();
  const sign = input.startsWith('-') ? -1n : 1n;
  const prefixes = { 2: /^0b/, 8: /^0o/, 16: /^0x/ };
  const unsigned = input.replace(/^[+-]/, '');
  const digits = prefixes[radix] ? unsigned.replace(prefixes[radix], '') : unsigned;
  if (!digits || digits.length > 512) return null;
  const base = BigInt(radix);
  let number = 0n;
  for (const character of digits) {
    const digit = '0123456789abcdef'.indexOf(character);
    if (digit < 0 || digit >= radix) return null;
    number = number * base + BigInt(digit);
  }
  return number * sign;
}
function updateBase() {
  const radix = Number($('#base-from').value);
  const number = exactInteger($('#base-number').value, radix);
  const results = $('#base-results');
  if (number === null) {
    results.replaceChildren();
    $('#base-status').textContent = 'Enter a whole number using digits supported by the selected base.';
    reportChallenge(null);
    return;
  }
  const values = Object.entries(baseLabels).map(([key, name]) => [name, number.toString(Number(key)).toUpperCase()]);
  putRows(results, values);
  $('#base-status').textContent = '';
  reportChallenge({ radix, decimal: number.toString() });
}
$('#base-form').addEventListener('input', updateBase);
$('#base-form').addEventListener('submit', event => event.preventDefault());
updateBase();
