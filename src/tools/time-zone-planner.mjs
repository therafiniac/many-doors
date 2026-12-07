import { $, $$, putRows } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';
import { zoneCities, zoneDateOptions, zoneDisplayFormatters, wallStamp, zoneCandidates } from '../lib/time-zone.mjs';

function cityTime(epoch, zone) {
  if (!zoneDisplayFormatters.has(zone)) zoneDisplayFormatters.set(zone, new Intl.DateTimeFormat(undefined,
    { ...zoneDateOptions, month: 'short', weekday: 'short', timeZone: zone, timeZoneName: 'short' }));
  return zoneDisplayFormatters.get(zone).format(epoch);
}
const zoneForm = $('#zone-form');
const zoneInput = $('#zone-time');
$('#zone-source').innerHTML = Object.entries(zoneCities).map(([id, label]) => `<option value="${id}">${label}</option>`).join('');
$('#zone-cities').innerHTML = Object.entries(zoneCities).filter(([id]) => id !== 'UTC').map(([id, label]) =>
  `<label><input type="checkbox" value="${id}" ${['Asia/Kolkata', 'Europe/London', 'America/New_York'].includes(id) ? 'checked' : ''}>${label}</label>`).join('');
zoneInput.value = new Date(Math.ceil(Date.now() / 1_800_000) * 1_800_000).toISOString().slice(0, 16);
function updateZones() {
  const source = $('#zone-source').value;
  const candidates = zoneInput.validity.valid && zoneInput.value ? zoneCandidates(zoneInput.value, source) : [];
  $('#zone-repeat-label').hidden = candidates.length < 2;
  const selected = $$('#zone-cities input:checked').map(input => input.value);
  const result = $('#zone-results');
  const epoch = candidates[Math.min(Number($('#zone-repeat').value), candidates.length - 1)];
  const invalid = epoch === undefined;
  $('#zone-message').textContent = invalid ? 'Choose a valid local time. Some times are skipped when clocks move forward.' :
    !selected.length ? 'Choose at least one city to compare.' : '';
  $('#zone-utc').textContent = invalid ? '' : cityTime(epoch, 'UTC');
  if (invalid) {
    result.replaceChildren();
    reportChallenge(null);
    return;
  }
  putRows(result, selected.map(zone => [zoneCities[zone], cityTime(epoch, zone)]));
  reportChallenge({ source, selected, hour: new Date(epoch).getUTCHours(), minute: new Date(epoch).getUTCMinutes(), previousDay: selected.some(zone => wallStamp(epoch, zone) < Math.floor(epoch / 86_400_000) * 86_400_000) });
}
zoneForm.addEventListener('input', updateZones);
zoneForm.addEventListener('submit', event => event.preventDefault());
updateZones();
