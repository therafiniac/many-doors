import { $, numberValue, loadToolData, storeToolData, formatMoney, putRows } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';
import { downloadBrowserFile } from '../app/browser-output.mjs';
import { serializeCsv } from '../lib/delimited.mjs';

const expenseKey = 'many-doors:expenses:v1';
const expenseCategories = ['Food', 'Transport', 'Home', 'Shopping', 'Learning', 'Other'];
const expenseSaved = loadToolData(expenseKey, { currency: 'INR', records: [] });
const expenses = Array.isArray(expenseSaved.records) ? expenseSaved.records : [];
let visibleExpenses = [];
let removedExpense;
const expenseForm = $('#expense-form');
const expenseOptions = expenseCategories.map(name => `<option>${name}</option>`).join('');
$('#expense-category').innerHTML = expenseOptions;
$('#expense-filter').innerHTML = '<option value="">All categories</option>' + expenseOptions;
$('#expense-currency').value = ['INR', 'USD', 'EUR', 'GBP'].includes(expenseSaved.currency) ? expenseSaved.currency : 'INR';
const expenseToday = new Date();
$('#expense-date').value = new Date(Date.UTC(expenseToday.getFullYear(), expenseToday.getMonth(), expenseToday.getDate())).toISOString().slice(0, 10);

function recordExpenses(message = '') {
  const month = $('#expense-month').value;
  const category = $('#expense-filter').value;
  visibleExpenses = expenses.filter(record => (!month || record.date.startsWith(month + '-')) && (!category || category === record.category))
    .sort((first, second) => second.date.localeCompare(first.date));
  const totals = new Map();
  const table = $('#expense-rows');
  table.replaceChildren();
  for (const record of visibleExpenses) {
    totals.set(record.currency, (totals.get(record.currency) ?? 0) + record.amount);
    const row = document.createElement('tr');
    for (const value of [record.date, record.category, record.note, formatMoney(record.amount, record.currency)]) {
      const cell = document.createElement('td');
      cell.textContent = value;
      row.append(cell);
    }
    const cell = document.createElement('td');
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'button button-subtle';
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', 'Remove ' + record.category + ' expense from ' + record.date);
    remove.addEventListener('click', () => deleteExpense(record.id));
    cell.append(remove);
    row.append(cell);
    table.append(row);
  }
  putRows($('#expense-totals'), [...totals.entries()].map(([currency, amount]) => ['Total in ' + currency, formatMoney(amount, currency)]));
  $('#expense-status').textContent = message || (visibleExpenses.length ? visibleExpenses.length + ' matching expenses.' : 'No matching expenses.');
  $('#expense-export').disabled = !visibleExpenses.length;
  $('#expense-add').disabled = expenses.length >= 300;
  $('#expense-undo').hidden = !removedExpense;
  storeToolData(expenseKey, { currency: $('#expense-currency').value, records: expenses });
  reportChallenge({ entries: expenses.length, matching: visibleExpenses.length, category, month });
}
function deleteExpense(id) {
  const index = expenses.findIndex(record => record.id === id);
  if (index < 0) return;
  [removedExpense] = expenses.splice(index, 1);
  recordExpenses('Expense removed.');
  $('#expense-undo').focus();
}
expenseForm.addEventListener('submit', event => {
  event.preventDefault();
  const amount = numberValue($('#expense-amount'));
  const date = $('#expense-date');
  if (!Number.isFinite(amount) || !date.validity.valid || !date.value || expenses.length >= 300) return;
  const id = globalThis.crypto?.randomUUID?.() ?? Date.now() + '-' + Math.random().toString(36).slice(2);
  expenses.push({ id, date: date.value, amount: Math.round(amount * 100), currency: $('#expense-currency').value,
    category: $('#expense-category').value, note: $('#expense-note').value.trim() });
  $('#expense-amount').value = '';
  $('#expense-note').value = '';
  recordExpenses('Expense added.');
  $('#expense-amount').focus();
});
for (const id of ['expense-month', 'expense-filter']) $('#' + id).addEventListener('input', () => recordExpenses());
$('#expense-clear').addEventListener('click', () => {
  $('#expense-month').value = '';
  $('#expense-filter').value = '';
  recordExpenses();
});
$('#expense-undo').addEventListener('click', () => {
  if (!removedExpense) return;
  if (expenses.length >= 300) { $('#expense-status').textContent = 'Remove an expense to make room before restoring.'; return; }
  expenses.push(removedExpense);
  removedExpense = undefined;
  recordExpenses('Expense restored.');
  $('#expense-add').focus();
});
$('#expense-export').addEventListener('click', () => {
  if (!visibleExpenses.length) return;
  const rows = visibleExpenses.map(({ date, category, note, currency, amount }) => [date, category, note, currency, (amount / 100).toFixed(2)]);
  downloadBrowserFile('many-doors-expenses.csv', serializeCsv([['Date','Category','Note','Currency','Amount'], ...rows], true) + '\r\n', 'text/csv;charset=utf-8');
  $('#expense-status').textContent = 'CSV ready.';
});
recordExpenses();
