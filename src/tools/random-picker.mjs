import { $ } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const pickerText = $('#picker-entries');
const pickerUnique = $('#picker-unique');
let pickerHistory = [];
let pickerDraws = 0;
const pickerDrawn = new Set();

function pickerChoices() {
  return [...new Set(pickerText.value.split('\n').map(line => line.trim()).filter(Boolean))].slice(0, 500);
}
function pickerEligible() {
  const names = pickerChoices();
  return pickerUnique.checked ? names.filter(item => !pickerDrawn.has(item)) : names;
}
function renderPicker() {
  const total = pickerChoices().length;
  const eligible = pickerEligible().length;
  $('#picker-draw').disabled = !eligible;
  $('#picker-result').value = pickerHistory[0] ?? '—';
  $('#picker-message').textContent = !total ? 'Enter one or more choices.' : !eligible ? 'All choices have been drawn. Reset the draws to play again.' :
    eligible + (eligible === 1 ? ' choice' : ' choices') + ' available.';
  const list = $('#picker-history');
  list.replaceChildren();
  for (const name of pickerHistory) {
    const item = document.createElement('li');
    item.textContent = name;
    list.append(item);
  }
  reportChallenge({ total, draws: pickerDraws, unique: pickerUnique.checked, remaining: eligible });
}
$('#picker-draw').addEventListener('click', () => {
  const choices = pickerEligible();
  if (!choices.length) return;
  const choice = choices[Math.floor(Math.random() * choices.length)];
  pickerHistory = [choice, ...pickerHistory].slice(0, 12);
  pickerDrawn.add(choice);
  pickerDraws++;
  renderPicker();
});
function resetPicker() {
  pickerHistory = [];
  pickerDrawn.clear();
  pickerDraws = 0;
  renderPicker();
}
$('#picker-reset').addEventListener('click', resetPicker);
pickerText.addEventListener('input', resetPicker);
pickerUnique.addEventListener('change', resetPicker);
renderPicker();
