import { $, $$, numberValue, loadToolData, storeToolData } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const decisionExample = {
  options: ['Walk', 'Bus', 'Bike'],
  criteria: [
    { name: 'Low cost', weight: '4', scores: ['10', '7', '8'] },
    { name: 'Travel speed', weight: '5', scores: ['3', '8', '9'] },
    { name: 'Comfort', weight: '3', scores: ['6', '8', '6'] },
  ],
};
const decisionKey = 'many-doors:matrix:v1';
const storedDecision = loadToolData(decisionKey, decisionExample);
let decision = Array.isArray(storedDecision.options) && Array.isArray(storedDecision.criteria) ? structuredClone(storedDecision) : structuredClone(decisionExample);
let decisionEdited = false;
const decisionTable = $('#decision-table');

function matrixInput(value, label, change, numeric = false, max = 10) {
  const input = document.createElement('input');
  input.type = numeric ? 'number' : 'text';
  input.value = value;
  input.setAttribute('aria-label', label);
  if (numeric) {
    Object.assign(input, { min: '0', max: String(max), step: 'any', required: true, inputMode: 'decimal' });
  } else {
    input.maxLength = 40;
  }
  input.addEventListener('input', () => {
    change(input.value);
    decisionEdited = true;
    updateDecisions();
  });
  return input;
}
function decisionCell(row, tag, content) {
  const cell = document.createElement(tag);
  if (typeof content === 'string') cell.textContent = content;
  else cell.append(content);
  row.append(cell);
}
function removeMatrixItem(label, removable, action) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'button button-subtle matrix-remove';
  button.textContent = 'Remove';
  button.setAttribute('aria-label', 'Remove ' + label);
  button.disabled = !removable;
  button.addEventListener('click', () => { action(); decisionEdited = true; renderMatrix(); });
  return button;
}
function renderMatrix() {
  decisionTable.replaceChildren();
  const head = decisionTable.createTHead();
  const header = head.insertRow();
  decisionCell(header, 'th', 'Criterion');
  decisionCell(header, 'th', 'Weight');
  for (const [column, name] of decision.options.entries()) {
    const group = document.createElement('div');
    group.append(matrixInput(name, 'Option ' + (column + 1) + ' name', value => { decision.options[column] = value; }));
    group.append(removeMatrixItem('option ' + (column + 1), decision.options.length > 2, () => {
      decision.options.splice(column, 1);
      for (const criterion of decision.criteria) criterion.scores.splice(column, 1);
    }));
    decisionCell(header, 'th', group);
  }
  const body = decisionTable.createTBody();
  for (const [index, criterion] of decision.criteria.entries()) {
    const row = body.insertRow();
    const position = 'Criterion ' + (index + 1);
    const group = document.createElement('div');
    group.append(matrixInput(criterion.name, position + ' name', value => { criterion.name = value; }));
    group.append(removeMatrixItem(position, decision.criteria.length > 1, () => { decision.criteria.splice(index, 1); }));
    decisionCell(row, 'th', group);
    decisionCell(row, 'td', matrixInput(criterion.weight, position + ' weight', value => { criterion.weight = value; }, true, 100));
    for (const [column, score] of criterion.scores.entries()) {
      decisionCell(row, 'td', matrixInput(score, position + ' score for option ' + (column + 1), value => { criterion.scores[column] = value; }, true));
    }
  }
  $('#decision-option').disabled = decision.options.length >= 6;
  $('#decision-criterion').disabled = decision.criteria.length >= 8;
  updateDecisions();
}
function updateDecisions() {
  const weights = decision.criteria.map(criterion => Number(criterion.weight));
  const weightTotal = weights.reduce((sum, weight) => sum + weight, 0);
  const valid = weightTotal > 0 && $$('input[type="number"]', decisionTable).every(input => Number.isFinite(numberValue(input)));
  const ranking = $('#decision-ranking');
  ranking.replaceChildren();
  $('#decision-message').textContent = valid ? '' : 'Complete the scores and weights, with at least one weight above zero.';
  storeToolData(decisionKey, decision);
  reportChallenge(valid ? { edited: decisionEdited, options: decision.options.length, criteria: decision.criteria.length, weightTotal } : null);
  if (!valid) return;
  const ordered = decision.options.map((name, column) => ({
    name: name.trim() || 'Option ' + (column + 1),
    score: decision.criteria.reduce((sum, criterion, index) => sum + weights[index] * Number(criterion.scores[column]), 0) / weightTotal,
  })).sort((a, b) => b.score - a.score);
  for (const { name, score } of ordered) {
    const item = document.createElement('li');
    item.textContent = name + ' · ' + score.toFixed(2) + ' / 10';
    ranking.append(item);
  }
}
$('#decision-option').addEventListener('click', () => {
  decision.options.push('Option ' + (decision.options.length + 1));
  for (const criterion of decision.criteria) criterion.scores.push('0');
  decisionEdited = true;
  renderMatrix();
});
$('#decision-criterion').addEventListener('click', () => {
  decision.criteria.push({ name: '', weight: '1', scores: decision.options.map(() => '0') });
  decisionEdited = true;
  renderMatrix();
});
$('#decision-reset').addEventListener('click', () => {
  decision = structuredClone(decisionExample);
  decisionEdited = false;
  renderMatrix();
});
renderMatrix();
