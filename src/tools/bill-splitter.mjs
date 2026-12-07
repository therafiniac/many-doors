import { $, numberValue } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

function billShares(amount, tipPercent, people, oneTips = false) {
  const amountMinor = Math.round(amount * 100);
  const tipMinor = Math.round(amountMinor * Math.round(tipPercent * 100) / 10_000);
  const total = amountMinor + tipMinor;
  const shared = oneTips ? amountMinor : total;
  const base = Math.floor(shared / people);
  return { tipMinor, total, base, extraPeople: shared % people };
}
const billForm = $('#bill-form');
function updateBill() {
  const amount = numberValue($('#bill-amount'));
  const tipPercent = numberValue($('#bill-tip'));
  const people = numberValue($('#bill-people'));
  const currency = $('#bill-currency').value;
  const oneTips = $('#bill-tip-mode').value === 'one';
  const invalid = ![amount, tipPercent, people].every(Number.isFinite);
  $('#bill-results').hidden = invalid;
  if (invalid) {
    reportChallenge(null);
    $('#bill-message').textContent = 'Enter an amount, a tip from 0 to 100%, and a whole number of people.';
    return;
  }
  const { tipMinor, total, base, extraPeople } = billShares(amount, tipPercent, people, oneTips);
  const extraPayer = oneTips && extraPeople > 0;
  const regularPeople = people - extraPeople - (oneTips && !extraPayer ? 1 : 0);
  const regularExtras = extraPeople - Number(extraPayer);
  reportChallenge({ currency, amount, tipPercent, people, oneTips, tipMinor, base, extraPeople });
  const formatter = new Intl.NumberFormat(undefined, { style: 'currency', currency });
  const money = value => formatter.format(value / 100);
  $('#bill-message').textContent = oneTips ? 'One person pays the full tip on top of their share.' : extraPeople ? 'The shares differ by one minor currency unit so they add up to the exact total.' : 'The total divides evenly.';
  $('#bill-tip-out').textContent = money(tipMinor);
  $('#bill-total-out').textContent = money(total);
  const group = count => count === 1 ? '1 person pays' : count + ' people pay each';
  $('#bill-base-row').hidden = regularPeople === 0;
  $('#bill-base-label').textContent = !extraPeople && !oneTips ? 'Each person pays' : group(regularPeople);
  $('#bill-base-out').textContent = money(base);
  $('#bill-tip-payer').hidden = !oneTips;
  $('#bill-tip-payer-out').textContent = money(base + tipMinor + Number(extraPayer));
  $('#bill-remainder-row').hidden = regularExtras === 0;
  $('#bill-remainder-label').textContent = group(regularExtras);
  $('#bill-remainder-out').textContent = money(base + 1);
}
billForm.addEventListener('input', updateBill);
billForm.addEventListener('submit', event => event.preventDefault());
updateBill();
