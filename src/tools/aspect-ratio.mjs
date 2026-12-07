import { $, numberValue, putRows } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

function commonDivisor(a, b) {
  while (b) [a, b] = [b, a % b];
  return a;
}
function updateAspect() {
  const [width, height, target] = ['width', 'height', 'target'].map(id => numberValue($('#aspect-' + id)));
  const side = $('#aspect-side').value;
  const valid = [width, height, target].every(Number.isFinite);
  const result = $('#aspect-result');
  const preview = $('#aspect-preview');
  const details = $('#aspect-details');
  $('#aspect-status').textContent = valid ? '' : 'Enter positive whole pixel values.';
  preview.hidden = !valid;
  if (!valid) {
    result.value = '—';
    details.replaceChildren();
    reportChallenge(null);
    return;
  }
  const [wider, taller] = side === 'width'
    ? [target, Math.max(1, Math.round(target * height / width))]
    : [Math.max(1, Math.round(target * width / height)), target];
  const gcd = commonDivisor(width, height);
  const ratio = width / gcd + ':' + height / gcd;
  const largest = Math.max(wider, taller);
  preview.style.width = (wider / largest * 100) + '%';
  preview.style.height = (taller / largest * 100) + '%';
  result.value = wider + ' × ' + taller + ' px';
  putRows(details, [['Original ratio', ratio], ['Original orientation', width === height ? 'Square' : width > height ? 'Landscape' : 'Portrait']]);
  reportChallenge({ width, height, side, target, wider, taller, ratio });
}
$('#aspect-form').addEventListener('input', updateAspect);
$('#aspect-form').addEventListener('submit', event => event.preventDefault());
$('#aspect-rotate').addEventListener('click', () => {
  const width = $('#aspect-width');
  const height = $('#aspect-height');
  [width.value, height.value] = [height.value, width.value];
  updateAspect();
});
updateAspect();
