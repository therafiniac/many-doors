import { $, numberValue, putRows } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const priceUnits = {
  weight: { basis: 'kg', units: { g: .001, kg: 1, oz: .028349523125, lb: .45359237 } },
  volume: { basis: 'L', units: { mL: .001, L: 1, 'US fl oz': .0295735295625 } },
  count: { basis: 'item', units: { item: 1, dozen: 12 } },
};
function priceOptions() {
  const { units } = priceUnits[$('#price-family').value];
  const options = Object.keys(units);
  for (const [index, item] of ['a', 'b'].entries()) {
    const select = $('#price-unit-' + item);
    select.innerHTML = options.map(unit => `<option>${unit}</option>`).join('');
    select.value = options[Math.min(index, options.length - 1)];
  }
  updatePrices();
}
function updatePrices() {
  const family = $('#price-family').value;
  const { units, basis } = priceUnits[family];
  const inputs = ['a', 'b'].map(item => {
    const price = numberValue($('#price-' + item));
    const quantity = numberValue($('#price-size-' + item));
    const unit = $('#price-unit-' + item).value;
    return { price, quantity, unit, cost: price / (quantity * units[unit]) };
  });
  const [a, b] = inputs.map(item => item.cost);
  const results = $('#price-results');
  if (![a, b].every(Number.isFinite)) {
    $('#price-winner').value = '—';
    $('#price-status').textContent = 'Enter a valid price and a size above zero for both packages.';
    results.replaceChildren();
    reportChallenge(null);
    return;
  }
  const currency = $('#price-currency').value;
  const unitMoney = new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 4 });
  const tied = Math.abs(a - b) <= 1e-9;
  const winner = tied ? 'tie' : a < b ? 'a' : 'b';
  $('#price-winner').value = tied ? 'Same unit price' : 'Package ' + winner.toUpperCase() + ' costs less per ' + basis;
  putRows(results, [['Package A', unitMoney.format(a) + ' / ' + basis], ['Package B', unitMoney.format(b) + ' / ' + basis]]);
  $('#price-status').textContent = tied ? '' : ((1 - Math.min(a, b) / Math.max(a, b)) * 100).toFixed(1) + '% less per ' + basis + ' than the other package.';
  reportChallenge({ family, winner, a, b });
}
$('#price-form').addEventListener('input', event => {
  if (event.target.id === 'price-family') priceOptions();
  else updatePrices();
});
$('#price-form').addEventListener('submit', event => event.preventDefault());
priceOptions();
