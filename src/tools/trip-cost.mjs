import { $, numberValue, formatMoney, putRows } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const tripForm = $('#trip-form');
const tripNumber = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
function showTrip() {
  const [distance, efficiency, price, people] = ['distance', 'efficiency', 'price', 'people'].map(id => numberValue($('#trip-' + id)));
  const round = Number($('#trip-route').value) === 2;
  const currency = $('#trip-currency').value;
  const invalid = ![distance, efficiency, price, people].every(Number.isFinite);
  $('#trip-breakdown').hidden = invalid;
  $('#trip-message').textContent = invalid ? 'Check the trip distance, fuel details, and number of people.' : '';
  if (invalid) {
    $('#trip-total').value = '—';
    reportChallenge(null);
    return;
  }
  const fullDistance = distance * (round ? 2 : 1);
  const liters = fullDistance * efficiency / 100;
  const total = Math.round(liters * Math.round(price * 100));
  $('#trip-total').value = formatMoney(total, currency);
  putRows($('#trip-breakdown'), [
    ['Distance traveled', tripNumber.format(fullDistance) + ' km'],
    ['Estimated fuel', tripNumber.format(liters) + ' L'],
    ['About per person', formatMoney(Math.round(total / people), currency)],
  ]);
  reportChallenge({ distance, efficiency, price, people, round, liters, total });
}
tripForm.addEventListener('input', showTrip);
tripForm.addEventListener('submit', event => event.preventDefault());
showTrip();
