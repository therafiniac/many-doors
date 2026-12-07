import { $ } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const mapForm = $('#map-form');
function updateMap() {
  const centimeters = Number($('#map-length').value);
  const scale = Number($('#map-scale').value);
  const meters = centimeters * scale / 100;
  const useKilometers = meters >= 1000;
  const formatter = new Intl.NumberFormat(undefined, { maximumFractionDigits: 4 });
  reportChallenge({ scale, meters });
  $('#map-length-value').value = centimeters;
  $('#map-reference').textContent = 'At this scale, 1 cm on the map represents ' + formatter.format(scale / 100) + ' m.';
  $('#map-preview').style.setProperty('--map-end', (24 + (centimeters - .5) / 11.5 * 65) + '%');
  $('#map-distance').value = formatter.format(useKilometers ? meters / 1000 : meters) + (useKilometers ? ' km' : ' m');
  $('#map-math').textContent = `${centimeters} cm × ${formatter.format(scale)} = ${formatter.format(meters * 100)} cm in the real world.`;
}
mapForm.addEventListener('input', updateMap);
mapForm.addEventListener('submit', event => event.preventDefault());
updateMap();
