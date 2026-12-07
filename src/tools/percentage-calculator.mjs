import { $, numberValue } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const percentModes = {
  of: { labels: ['Percentage', 'Number'], formula: 'Percentage ÷ 100 × number', evaluate: (a, b) => a / 100 * b },
  share: { labels: ['Part', 'Whole'], formula: 'Part ÷ whole × 100', evaluate: (a, b) => a / b * 100 },
  change: { labels: ['Original value', 'New value'], formula: '(New value − original value) ÷ absolute original value × 100', evaluate: (a, b) => (b - a) / Math.abs(a) * 100 },
};
const percentFormat = new Intl.NumberFormat(undefined, { maximumSignificantDigits: 10 });
function updatePercent() {
  const mode = $('#percent-mode').value;
  const { labels, formula, evaluate } = percentModes[mode];
  $('#percent-label-a').textContent = labels[0];
  $('#percent-label-b').textContent = labels[1];
  $('#percent-formula').textContent = formula;
  const a = numberValue($('#percent-a'));
  const b = numberValue($('#percent-b'));
  const value = evaluate(a, b);
  const zeroBase = (mode === 'share' && b === 0) || (mode === 'change' && a === 0);
  const valid = Number.isFinite(value) && !zeroBase;
  $('#percent-result').value = valid ? percentFormat.format(value || 0) + (mode === 'of' ? '' : '%') : '—';
  $('#percent-status').textContent = valid ? '' : zeroBase ? 'This calculation needs a nonzero starting amount.' : 'Enter two numbers in the supported range.';
  reportChallenge(valid ? { mode, a, b, value } : null);
}
$('#percent-form').addEventListener('input', updatePercent);
$('#percent-form').addEventListener('submit', event => event.preventDefault());
updatePercent();
