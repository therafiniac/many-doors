import { copyBrowserText, downloadBrowserFile } from './browser-output.mjs';
import { readPageData } from './page-data.mjs';

const backupEntries = readPageData('backup-data');
const backupFormat = 'many-doors-backup-v1';
const personalKeys = {
  'many-doors:budget:v1': 'budget', 'many-doors:checklist:v1': 'checklists',
  'many-doors:flashcards:v1': 'flashcards', 'many-doors:matrix:v1': 'decision matrices',
  'many-doors:shifts:v1': 'work hours', 'many-doors:expenses:v1': 'expense records',
};
const recordKeys = ['many-doors:memory-records:v1', 'many-doors:typing:v1', 'many-doors:focus:v1'];
const courseRecords = new Map(backupEntries.filter(entry => entry.kind === 'course').map(entry => [
  entry.id === 'az-900' ? 'az900-mission-lab:v1' : 'many-doors:' + entry.id + ':v1', entry.study,
]));
const courseKeys = [...courseRecords.keys()];
const flagKeys = new Set(backupEntries.flatMap(({ id, goals }) => [
  'many-doors:saved:v1:' + id, ...goals.map(goal => 'many-doors:challenges:v1:' + id + '/' + goal.id),
]));
const knownKeys = [...flagKeys, ...courseKeys, ...recordKeys, ...Object.keys(personalKeys)];
const backupStatus = document.querySelector('#backup-status');
const importButton = document.querySelector('#backup-import');
const replaceOption = document.querySelector('#backup-replace');
const plainRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const safeText = value => typeof value === 'string';
const nonnegative = value => Number.isSafeInteger(value) && value >= 0;
const currencies = ['INR', 'USD', 'EUR', 'GBP'];
function validCourseRecord(data, study) {
  const validQuestion = id => typeof id === 'string' && Object.hasOwn(study.questions, id);
  const validAnswer = (id, answer) => validQuestion(id) && nonnegative(answer) && answer < study.questions[id];
  const validOrder = (id, order) => validQuestion(id) && Array.isArray(order) &&
    order.length === study.questions[id] && new Set(order).size === order.length && order.every(option => validAnswer(id, option));
  const fieldsValid = (record, validate) => plainRecord(record) && Object.entries(record).every(([id, value]) => validate(id, value));
  if (!plainRecord(data) || !fieldsValid(data.completed, (id, completed) => Object.hasOwn(study.missions, id) && typeof completed === 'boolean') ||
    !fieldsValid(data.practice, (id, item) => validQuestion(id) && plainRecord(item) && nonnegative(item.tries) && nonnegative(item.streak)
      && typeof item.learned === 'boolean' && Number.isFinite(item.due) && validQuestion(item.last))) return false;
  const runs = data.runs === undefined ? {} : data.runs;
  if (!fieldsValid(runs, (id, run) => {
    if (!Object.hasOwn(study.missions, id) || !plainRecord(run)) return false;
    const questions = study.missions[id];
    return typeof run.started === 'boolean' && nonnegative(run.index) && run.index <= questions.length &&
      fieldsValid(run.answers, (question, answer) => questions.includes(question) && validAnswer(question, answer)) &&
      fieldsValid(run.orders, (question, order) => questions.includes(question) && validOrder(question, order));
  })) return false;
  const test = data.test;
  if (test !== null && test !== undefined) {
    if (!plainRecord(test) || !study.modes.includes(test.mode) ||
      !(test.deadline === null || Number.isFinite(test.deadline)) || !Array.isArray(test.items) ||
      !nonnegative(test.index) || test.index >= test.items.length ||
      !test.items.every(item => plainRecord(item) && validOrder(item.id, item.options)) ||
      !fieldsValid(test.answers, validAnswer)) return false;
  }
  const latest = data.latest;
  return latest == null || (plainRecord(latest) && study.modes.includes(latest.mode) &&
    Array.isArray(latest.results) && latest.results.every(item => plainRecord(item) && validQuestion(item.id)
      && (item.answer === null || validAnswer(item.id, item.answer)) && typeof item.correct === 'boolean') &&
    Array.isArray(latest.stats) && latest.stats.every(item => plainRecord(item) && study.domains.includes(item.id)
      && nonnegative(item.total) && nonnegative(item.correct) && item.correct <= item.total));
}

let staged;
let readVersion = 0;

function validBackupValue(key, value) {
  if (flagKeys.has(key)) return value === '1';
  if (typeof value !== 'string') return false;
  let data;
  try { data = JSON.parse(value); } catch { return false; }
  if (courseRecords.has(key)) return validCourseRecord(data, courseRecords.get(key));
  switch (key) {
    case 'many-doors:memory-records:v1':
    case 'many-doors:typing:v1':
      return plainRecord(data) && Object.values(data).every(value => Number.isFinite(value) && value >= 0);
    case 'many-doors:focus:v1':
      return plainRecord(data) && ['focus', 'break'].includes(data.phase) &&
        [data.focus, data.break, data.focused, data.breaks, data.remaining].every(Number.isFinite) &&
        (data.deadline === null || Number.isFinite(data.deadline)) && typeof data.started === 'boolean';
    case 'many-doors:budget:v1':
      return plainRecord(data) && [data.income, data.savings].every(safeText) && currencies.includes(data.currency) &&
        Array.isArray(data.expenses) && data.expenses.every(row => Array.isArray(row) && row.length === 2 && row.every(safeText));
    case 'many-doors:checklist:v1':
      return plainRecord(data) && safeText(data.title) && Array.isArray(data.tasks)
        && data.tasks.every(task => plainRecord(task) && safeText(task.text) && typeof task.done === 'boolean');
    case 'many-doors:flashcards:v1':
      return Array.isArray(data) && data.every(card => plainRecord(card) && safeText(card.prompt) && safeText(card.answer));
    case 'many-doors:shifts:v1':
      return Array.isArray(data) && data.every(row => Array.isArray(row) && row.length === 3 && row.every(safeText));
    case 'many-doors:matrix:v1':
      return plainRecord(data) && Array.isArray(data.options) && data.options.length >= 2 && data.options.every(safeText)
        && Array.isArray(data.criteria) && data.criteria.length > 0
        && data.criteria.every(row => plainRecord(row) && safeText(row.name) && safeText(row.weight)
          && Array.isArray(row.scores) && row.scores.length === data.options.length && row.scores.every(safeText));
    case 'many-doors:expenses:v1':
      return plainRecord(data) && currencies.includes(data.currency) && Array.isArray(data.records)
        && data.records.every(row => plainRecord(row) && [row.id, row.date, row.category, row.note].every(safeText) && currencies.includes(row.currency)
          && Number.isSafeInteger(row.amount) && row.amount > 0);
    default:
      return false;
  }
}

function parseBackup(source) {
  const data = JSON.parse(source);
  if (data?.format !== backupFormat || !plainRecord(data.records)) throw new Error('Choose a backup exported from Many Doors.');
  const found = [];
  for (const key of knownKeys) if (Object.hasOwn(data.records, key)) {
    if (!validBackupValue(key, data.records[key])) throw new Error('This backup contains an invalid record. No changes were made.');
    found.push([key, data.records[key]]);
  }
  if (!found.length) throw new Error('There are no recognized Many Doors records in this file.');
  return found;
}

function restoreBackup(records, replace) {
  const changes = records.map(([key, value]) => [key, value, localStorage.getItem(key)])
    .filter(([key, value, old]) => old !== value && (old === null || replace || flagKeys.has(key)));
  const applied = [];
  try {
    for (const [key, value, old] of changes) {
      localStorage.setItem(key, value);
      applied.push([key, old]);
    }
  } catch (error) {
    for (const [key, old] of applied.reverse()) {
      if (old === null) localStorage.removeItem(key);
      else localStorage.setItem(key, old);
    }
    throw error;
  }
  return changes.length;
}

document.querySelector('#backup-export').addEventListener('click', () => {
  try {
    const include = document.querySelector('#backup-personal').checked;
    const records = {};
    for (const key of knownKeys) {
      if (!include && Object.hasOwn(personalKeys, key)) continue;
      const value = localStorage.getItem(key);
      if (value !== null && validBackupValue(key, value)) records[key] = value;
    }
    const count = Object.keys(records).length;
    if (!count) { backupStatus.textContent = 'There is no saved data to export yet.'; return; }
    const timestamp = new Date().toISOString();
    downloadBrowserFile('many-doors-backup-' + timestamp.slice(0, 10) + '.json',
      JSON.stringify({ format: backupFormat, exportedAt: timestamp, records }, null, 2), 'application/json');
    backupStatus.textContent = 'Downloaded ' + count + (count === 1 ? ' record.' : ' records.');
  } catch {
    backupStatus.textContent = 'Browser storage or downloading is unavailable.';
  }
});

document.querySelector('#backup-file').addEventListener('change', async event => {
  const version = ++readVersion;
  const file = event.target.files[0];
  const summary = document.querySelector('#backup-preview');
  staged = undefined;
  importButton.disabled = true;
  backupStatus.textContent = '';
  summary.textContent = '';
  if (!file) return;
  try {
    if (file.size > 4_000_000) throw new Error('Choose a backup smaller than 4 MB.');
    const source = await file.text();
    if (version !== readVersion) return;
    staged = parseBackup(source);
    const personal = staged.filter(([key]) => Object.hasOwn(personalKeys, key)).map(([key]) => personalKeys[key]);
    summary.textContent = staged.length + ' recognized records.' + (personal.length ? ' Saved tool data includes ' + personal.join(', ') + '.' : '');
    importButton.disabled = false;
  } catch (error) {
    if (version === readVersion) backupStatus.textContent = error instanceof SyntaxError ? 'The selected file is not valid JSON.' : error.message;
  }
});
importButton.addEventListener('click', () => {
  if (!staged) return;
  try {
    const changed = restoreBackup(staged, replaceOption.checked);
    backupStatus.textContent = changed ? 'Restored ' + changed + (changed === 1 ? ' record.' : ' records.') :
      'No changes were needed. Existing records were kept.';
  } catch {
    backupStatus.textContent = 'The backup could not be restored because browser storage is unavailable or full.';
  }
});
