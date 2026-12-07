import { $, numberValue } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

function paintEstimate(length, width, height, openings, coats, coverage) {
  const gross = 2 * (length + width) * height;
  const net = gross - openings;
  const area = net * coats;
  return { gross, net, area, liters: area / coverage };
}
const paintForm = $('#paint-form');
let paintEdited = false;
function updatePaint() {
  const inputs = ['length', 'width', 'height', 'openings', 'coats', 'coverage', 'extra', 'can'];
  const values = inputs.map(name => numberValue($('#paint-' + name)));
  let message = values.every(Number.isFinite) ? '' : 'Check the measurements, coats, and paint coverage.';
  const [length, width, height, openings, coats, coverage, extra, can] = values;
  const { gross, net, area, liters: estimated } = paintEstimate(length, width, height, openings, coats, coverage);
  const liters = Math.max(0, estimated) * (1 + extra / 100);
  const count = Math.max(0, Math.ceil(liters / can - 1e-9));
  if (!message && net < -1e-8) message = 'The total area of doors and windows exceeds the wall area.';
  $('#paint-message').textContent = message;
  $('#paint-results').hidden = Boolean(message);
  if (message) {
    reportChallenge(null);
    return;
  }
  reportChallenge({ edited: paintEdited, length, width, height, openings, coats, coverage, extra, can, liters, count });
  const format = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format;
  const squareMeters = value => format(Math.max(0, value)) + ' m²';
  $('#paint-liters').value = format(liters) + ' L';
  $('#paint-cans').textContent = count + ' × ' + format(can) + ' L';
  $('#paint-gross').textContent = squareMeters(gross);
  $('#paint-net').textContent = squareMeters(net);
  $('#paint-all-coats').textContent = squareMeters(area);
}
paintForm.addEventListener('input', () => { paintEdited = true; updatePaint(); });
paintForm.addEventListener('submit', event => event.preventDefault());
updatePaint();
