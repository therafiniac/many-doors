import { $, $$, putRows } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const controls = $('#stats-controls');
const inputs = $$('input', controls);
const valuesText = $('#stats-values');
const chart = $('#stats-chart');
const prediction = $('#stats-prediction');
const feedback = $('#stats-feedback');
const remove = $('#stats-remove');
const numberFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
const format = value => numberFormat.format(value);
const choices = { mean: 'The mean moved farther.', median: 'The median moved farther.', tie: 'Both moved by the same amount.' };
let confirmedPrediction = '';

function describe(values) {
  const sorted = [...values].sort((first, second) => first - second);
  const count = sorted.length;
  const mean = sorted.reduce((sum, value) => sum + value, 0) / count;
  const midpoint = Math.floor(count / 2);
  const median = count % 2 ? sorted[midpoint] : (sorted[midpoint - 1] + sorted[midpoint]) / 2;
  const squaredDistances = sorted.reduce((sum, value) => sum + (value - mean) ** 2, 0);
  return { sorted, mean, median, range: sorted.at(-1) - sorted[0], deviation: Math.sqrt(squaredDistances / count) };
}

function renderStats() {
  const original = inputs.map(input => {
    const value = Number(input.value);
    controls.querySelector('output[for="' + input.id + '"]').value = format(value);
    return value;
  });
  const added = Boolean(confirmedPrediction);
  const data = added ? [...original, 100] : original;
  const current = describe(data);

  chart.replaceChildren(...data.map((value, index) => {
    const bar = document.createElement('div');
    bar.style.setProperty('--bar-width', value + '%');
    bar.classList.toggle('stats-added', added && index === data.length - 1);
    return bar;
  }));
  valuesText.textContent = 'Sorted values: ' + current.sorted.map(format).join(', ');
  putRows($('#stats-summary'), [
    ['Mean', format(current.mean)], ['Median', format(current.median)], ['Range', format(current.range)],
    ['Population standard deviation', format(current.deviation)],
  ]);
  remove.hidden = !added;
  if (!added) {
    feedback.textContent = '';
    reportChallenge(null);
    return;
  }

  const before = describe(original);
  const meanChange = Math.abs(current.mean - before.mean);
  const medianChange = Math.abs(current.median - before.median);
  const sameChange = Math.abs(meanChange - medianChange) < 1e-9;
  const answer = sameChange ? 'tie' : meanChange > medianChange ? 'mean' : 'median';
  const verdict = answer === confirmedPrediction ? 'Correct. ' : 'Try comparing the changes. ';
  feedback.textContent = verdict + choices[answer] + ' Mean: ' + format(before.mean) + ' → ' + format(current.mean) +
    '. Median: ' + format(before.median) + ' → ' + format(current.median) + '.';
  reportChallenge({ answer, correct: answer === confirmedPrediction, meanChange, medianChange });
}

function resetPrediction() {
  prediction.value = '';
  confirmedPrediction = '';
  renderStats();
}

controls.addEventListener('input', resetPrediction);
$('#stats-sample').addEventListener('click', () => {
  for (const [index, value] of [12, 18, 20, 24, 26].entries()) inputs[index].value = String(value);
  resetPrediction();
});
$('#stats-experiment').addEventListener('submit', event => {
  event.preventDefault();
  if (!prediction.value) return;
  confirmedPrediction = prediction.value;
  renderStats();
});
remove.addEventListener('click', resetPrediction);
renderStats();
