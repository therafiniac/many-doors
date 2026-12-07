import { $, $$, numberValue, putRows } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const gradeRows = $('#grade-rows');
const gradeExample = [['Project', '80', '30'], ['Midterm', '90', '20']];
const gradeFields = ['name', 'score', 'weight'];
const gradeFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 3 });
const asPercent = value => gradeFormat.format(value) + '%';

function addGradeItem(values = ['', '0', '0']) {
  const row = $('#grade-template').content.firstElementChild.cloneNode(true);
  gradeFields.forEach((field, index) => { $(`[data-grade="${field}"]`, row).value = values[index]; });
  gradeRows.append(row);
  return row;
}
function gradeProjection(scores, target) {
  const weight = scores.reduce((sum, row) => sum + row.weight, 0);
  const earned = scores.reduce((sum, row) => sum + row.score * row.weight / 100, 0);
  const remaining = Math.max(0, 100 - weight);
  const needed = remaining > 1e-8 ? Math.max(0, (target - earned) * 100 / remaining) : null;
  return { weight, earned, remaining, needed, current: weight > 0 ? 100 * earned / weight : null };
}
function updateGrades() {
  const rows = $$('.shift-row', gradeRows);
  const scores = rows.map((row, index) => {
    const remove = $('[data-grade-remove]', row);
    remove.disabled = rows.length <= 1;
    remove.setAttribute('aria-label', 'Remove ' + ($('[data-grade="name"]', row).value.trim() || 'item ' + (index + 1)));
    return { score: numberValue($('[data-grade="score"]', row)), weight: numberValue($('[data-grade="weight"]', row)) };
  });
  $('#grade-add').disabled = rows.length >= 20;
  const target = numberValue($('#grade-target'));
  const valid = Number.isFinite(target) && scores.every(row => Number.isFinite(row.score) && Number.isFinite(row.weight));
  const grade = gradeProjection(scores, target);
  const status = $('#grade-status');
  const result = $('#grade-current');
  const details = $('#grade-details');
  if (!valid || grade.weight > 100 + 1e-8) {
    result.value = '—';
    details.replaceChildren();
    status.textContent = valid ? 'Completed weights add up to more than 100%.' : 'Fill in scores, weights, and a target between 0% and 100%.';
    reportChallenge(null);
    return;
  }
  result.value = grade.current === null ? '—' : asPercent(grade.current);
  putRows(details, [['Completed course weight', asPercent(grade.weight)], ['Course points earned', gradeFormat.format(grade.earned) + ' / 100'],
    ['Remaining weight', asPercent(grade.remaining)], ['Average needed on remaining work', grade.needed === null ? 'No work remaining' : asPercent(grade.needed)]]);
  status.textContent = grade.needed > 100 + 1e-8 ? 'This target would require more than 100% on remaining work.' :
    grade.needed === null && grade.earned < target ? 'The final grade falls short of the target.' : '';
  reportChallenge({ ...grade, target, rows: rows.length });
}
function refillGrades() {
  gradeRows.replaceChildren();
  for (const row of gradeExample) addGradeItem(row);
  $('#grade-target').value = '85';
  updateGrades();
}
$('#grade-form').addEventListener('input', updateGrades);
$('#grade-form').addEventListener('submit', event => event.preventDefault());
$('#grade-add').addEventListener('click', () => {
  const row = addGradeItem();
  updateGrades();
  $('[data-grade="name"]', row).focus();
});
$('#grade-example').addEventListener('click', refillGrades);
gradeRows.addEventListener('click', event => {
  const button = event.target.closest('[data-grade-remove]');
  if (!button || button.disabled) return;
  button.closest('.shift-row').remove();
  updateGrades();
  $('#grade-add').focus();
});
refillGrades();
