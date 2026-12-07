import { $, $$, numberValue } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const sampleIngredients = [['Flour', '1 1/2', 'cups'], ['Milk', '1', 'cup'], ['Sugar', '3/4', 'tbsp']];
const ingredientList = $('#ingredients');
const ingredientTemplate = $('#ingredient-template');
const recipeNumber = new Intl.NumberFormat(undefined, { maximumFractionDigits: 3 });

function parseQuantity(input) {
  const text = input.trim();
  if (/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) return Number(text);
  const fraction = text.match(/^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/);
  if (!fraction || Number(fraction[3]) === 0) return NaN;
  return Number(fraction[1] ?? 0) + Number(fraction[2]) / Number(fraction[3]);
}
function formatQuantity(value) {
  const whole = Math.floor(value);
  const remainder = value - whole;
  const fraction = [[1, 8, '⅛'], [1, 4, '¼'], [1, 3, '⅓'], [3, 8, '⅜'], [1, 2, '½'],
    [5, 8, '⅝'], [2, 3, '⅔'], [3, 4, '¾'], [7, 8, '⅞']]
    .find(([numerator, denominator]) => Math.abs(remainder - numerator / denominator) < 1e-9);
  if (!fraction) return recipeNumber.format(value);
  return (whole ? recipeNumber.format(whole) : '') + fraction[2];
}
function addIngredient([name = '', quantity = '', unit = ''] = []) {
  const row = ingredientTemplate.content.firstElementChild.cloneNode(true);
  $('[data-ingredient="name"]', row).value = name;
  $('[data-ingredient="quantity"]', row).value = quantity;
  $('[data-ingredient="unit"]', row).value = unit;
  ingredientList.append(row);
  return row;
}
function renderRecipe() {
  const original = numberValue($('#recipe-original'));
  const target = numberValue($('#recipe-target'));
  const multiplier = target / original;
  const servingsValid = Number.isFinite(multiplier);
  const rows = $$('.ingredient', ingredientList);
  const results = $('#recipe-results');
  results.replaceChildren();
  $('#recipe-add').disabled = rows.length >= 20;
  $('#recipe-scale').textContent = servingsValid ? 'Multiply each quantity by ' + recipeNumber.format(multiplier) + ' for ' + target + ' servings.' : '';
  const quantities = [];
  let invalid = 0;
  for (const [index, row] of rows.entries()) {
    const name = $('[data-ingredient="name"]', row).value.trim();
    const quantityField = $('[data-ingredient="quantity"]', row);
    const unit = $('[data-ingredient="unit"]', row).value.trim();
    const remove = $('[data-remove]', row);
    remove.disabled = rows.length === 1;
    remove.setAttribute('aria-label', 'Remove ' + (name || 'ingredient ' + (index + 1)));
    const quantity = parseQuantity(quantityField.value);
    const empty = !name && !quantityField.value.trim() && !unit;
    const valid = servingsValid && Number.isFinite(quantity) && quantity <= 1e9;
    quantityField.setAttribute('aria-invalid', String(!empty && !Number.isFinite(quantity)));
    if (empty) continue;
    if (!valid) { invalid++; continue; }
    quantities.push(quantity);
    const item = document.createElement('li');
    item.textContent = [formatQuantity(quantity * multiplier), unit, name || 'Ingredient ' + (index + 1)].filter(Boolean).join(' ');
    results.append(item);
  }
  $('#recipe-message').textContent = !servingsValid ? 'Enter a whole number of servings for both fields.' :
    invalid ? 'Check ' + invalid + (invalid === 1 ? ' ingredient quantity.' : ' ingredient quantities.') :
      quantities.length ? '' : 'Add an ingredient to see the scaled amount.';
  reportChallenge(servingsValid && quantities.length && !invalid ? { original, target, quantities } : null);
}
function refillRecipe() {
  ingredientList.replaceChildren();
  for (const row of sampleIngredients) addIngredient(row);
  $('#recipe-original').value = '4';
  $('#recipe-target').value = '6';
  renderRecipe();
}
$('#recipe-form').addEventListener('input', renderRecipe);
$('#recipe-form').addEventListener('submit', event => event.preventDefault());
$('#recipe-add').addEventListener('click', () => {
  const row = addIngredient();
  renderRecipe();
  $('[data-ingredient="name"]', row).focus();
});
ingredientList.addEventListener('click', event => {
  const button = event.target.closest('[data-remove]');
  if (!button) return;
  const row = button.closest('.ingredient');
  const neighbor = row.nextElementSibling ?? row.previousElementSibling;
  row.remove();
  renderRecipe();
  if (neighbor) $('[data-ingredient="name"]', neighbor).focus();
});
$('#recipe-reset').addEventListener('click', refillRecipe);
refillRecipe();
