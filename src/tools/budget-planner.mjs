import { $, $$, numberValue, loadToolData, storeToolData, formatMoney, putRows } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const budgetKey = 'many-doors:budget:v1';
const budgetExample = { income: '40000', savings: '5000', currency: 'INR', expenses: [['Housing', '15000'], ['Food', '8000'], ['Transit', '2500']] };
const budgetRows = $('#budget-rows');
let budgetEdited = false;
function addBudgetExpense(name = '', amount = '0') {
  const row = $('#budget-row').content.firstElementChild.cloneNode(true);
  $('[data-budget-name]', row).value = name;
  $('[data-budget-amount]', row).value = amount;
  budgetRows.append(row);
  return row;
}
function renderBudget(data) {
  $('#budget-income').value = data.income;
  $('#budget-savings').value = data.savings;
  $('#budget-currency').value = data.currency;
  budgetRows.replaceChildren();
  for (const [name, amount] of data.expenses) addBudgetExpense(name, amount);
  updateBudget();
}
function updateBudget() {
  const income = numberValue($('#budget-income'));
  const savings = numberValue($('#budget-savings'));
  const currency = $('#budget-currency').value;
  const rows = $$('.utility-row', budgetRows);
  const expenses = rows.map((row, index) => {
    const name = $('[data-budget-name]', row).value.trim() || 'Expense ' + (index + 1);
    $('[data-budget-remove]', row).setAttribute('aria-label', 'Remove ' + name);
    return { name, value: numberValue($('[data-budget-amount]', row)) };
  });
  $('#budget-add').disabled = rows.length >= 25;
  const chart = $('#budget-chart');
  chart.replaceChildren();
  const invalid = ![income, savings, ...expenses.map(expense => expense.value)].every(Number.isFinite);
  $('#budget-breakdown').hidden = invalid;
  if (invalid) {
    $('#budget-left').value = '—';
    $('#budget-message').textContent = 'Enter a valid amount in each row.';
    reportChallenge(null);
    return;
  }
  const cents = amount => Math.round(amount * 100);
  const spending = expenses.reduce((total, entry) => total + cents(entry.value), 0);
  const left = cents(income) - cents(savings) - spending;
  $('#budget-left').value = formatMoney(left, currency);
  $('#budget-message').textContent = left < 0 ? 'This plan exceeds the income entered.' : '';
  putRows($('#budget-breakdown'), [['Expenses', formatMoney(spending, currency)], ['Planned savings', formatMoney(cents(savings), currency)]]);
  for (const entry of expenses) {
    const item = document.createElement('li');
    const label = document.createElement('span');
    const bar = document.createElement('progress');
    label.textContent = entry.name + ' · ' + formatMoney(cents(entry.value), currency);
    bar.max = spending || 1;
    bar.value = cents(entry.value);
    bar.setAttribute('aria-hidden', 'true');
    item.append(label, bar);
    chart.append(item);
  }
  storeToolData(budgetKey, {
    income: $('#budget-income').value, savings: $('#budget-savings').value, currency,
    expenses: rows.map(row => [$('[data-budget-name]', row).value, $('[data-budget-amount]', row).value]),
  });
  reportChallenge({ edited: budgetEdited, income, savings, spending, left, count: expenses.length });
}
$('#budget-form').addEventListener('input', () => { budgetEdited = true; updateBudget(); });
$('#budget-form').addEventListener('submit', event => event.preventDefault());
$('#budget-add').addEventListener('click', () => {
  const row = addBudgetExpense();
  budgetEdited = true;
  updateBudget();
  $('[data-budget-name]', row).focus();
});
$('#budget-sample').addEventListener('click', () => { budgetEdited = false; renderBudget(budgetExample); });
budgetRows.addEventListener('click', event => {
  const button = event.target.closest('[data-budget-remove]');
  if (!button) return;
  button.closest('.utility-row').remove();
  budgetEdited = true;
  updateBudget();
  $('#budget-add').focus();
});
const budgetSaved = loadToolData(budgetKey, budgetExample);
renderBudget(Array.isArray(budgetSaved.expenses) ? budgetSaved : budgetExample);
