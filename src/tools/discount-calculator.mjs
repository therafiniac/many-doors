import { $, numberValue, formatMoney, putRows } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

function discountBill(price, rate, tax) {
  const minor = Math.round(price * 100);
  const percent = (amount, percentage) => Math.round(amount * Math.round(percentage * 100) / 10000);
  const discount = percent(minor, rate);
  const subtotal = minor - discount;
  const taxCharge = percent(subtotal, tax);
  const total = subtotal + taxCharge;
  return { discount, subtotal, taxCharge, total, saved: minor + percent(minor, tax) - total };
}
const discountForm = $('#discount-form');
function showDiscount() {
  const [price, rate, tax] = ['price', 'rate', 'tax'].map(id => numberValue($('#discount-' + id)));
  const currency = $('#discount-currency').value;
  const invalid = ![price, rate, tax].every(Number.isFinite);
  $('#discount-breakdown').hidden = invalid;
  $('#discount-message').textContent = invalid ? 'Enter a valid price, discount, and tax rate.' : '';
  if (invalid) {
    $('#discount-total').value = '—';
    reportChallenge(null);
    return;
  }
  const { discount, subtotal, taxCharge, total, saved } = discountBill(price, rate, tax);
  $('#discount-total').value = formatMoney(total, currency);
  putRows($('#discount-breakdown'), [['Discount', discount], ['Price before tax', subtotal], ['Tax', taxCharge], ['Saved versus full price with tax', saved]]
    .map(([name, value]) => [name, formatMoney(value, currency)]));
  reportChallenge({ price, rate, tax, total, saved });
}
discountForm.addEventListener('input', showDiscount);
discountForm.addEventListener('submit', event => event.preventDefault());
showDiscount();
