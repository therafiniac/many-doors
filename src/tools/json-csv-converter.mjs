import { $ } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';
import { copyBrowserText, downloadBrowserFile } from '../app/browser-output.mjs';
import { parseDelimited, serializeCsv } from '../lib/delimited.mjs';

const dataResult = $('#data-result');
const dataStatus = $('#data-status');
const dataInput = $('#data-input');
const dataMode = $('#data-mode');
let exportedData;

function flatJsonRows(source) {
  const parsed = JSON.parse(source);
  const records = Array.isArray(parsed) ? parsed : [parsed];
  if (!records.length || records.length > 4999) throw new Error('Provide one or more records, with up to 4,999 data rows.');
  const keys = new Set();
  for (const row of records) {
    if (!row || typeof row !== 'object' || Array.isArray(row)) throw new Error('Each JSON record must be an object.');
    for (const [key, value] of Object.entries(row)) {
      if (!key.trim()) throw new Error('Column names must not be blank.');
      if (value !== null && typeof value === 'object') throw new Error('Use flat JSON records. Nested objects and arrays need their own columns.');
      if (typeof value === 'number' && (!Number.isFinite(value) || (Number.isInteger(value) && !Number.isSafeInteger(value)))) throw new Error('Use a JSON string for integers outside JavaScript’s exact integer range.');
      keys.add(key);
      if (keys.size > 100) throw new Error('The data has more than 100 columns.');
    }
  }
  if (!keys.size) throw new Error('Add at least one named field.');
  const names = [...keys];
  return [names, ...records.map(row => names.map(name => Object.hasOwn(row, name) ? row[name] : ''))];
}
function csvRecords(source) {
  const [header, ...rows] = parseDelimited(source, ',');
  if (!header || header.some(key => !key.trim()) || new Set(header).size !== header.length) {
    throw new Error('The first CSV row must contain unique, nonblank column names.');
  }
  if (rows.some(row => row.length > header.length)) throw new Error('A row has more fields than the header.');
  return rows.map(row => Object.fromEntries(header.map((key, index) => [key, row[index] ?? ''])));
}
function convertData() {
  exportedData = undefined;
  dataResult.value = '';
  try {
    const mode = dataMode.value;
    if (!dataInput.value.trim()) throw new Error('Enter JSON or CSV to convert.');
    if (mode === 'to-csv') {
      const rows = flatJsonRows(dataInput.value);
      exportedData = { content: serializeCsv(rows, $('#data-safe').checked), type: 'csv', count: rows.length - 1 };
    } else {
      const rows = csvRecords(dataInput.value);
      exportedData = { content: JSON.stringify(rows, null, 2), type: 'json', count: rows.length };
    }
    dataResult.value = exportedData.content;
    dataStatus.textContent = 'Converted ' + exportedData.count + (exportedData.count === 1 ? ' record.' : ' records.');
    reportChallenge({ mode, count: exportedData.count });
  } catch (error) {
    dataStatus.textContent = error.message;
    reportChallenge(null);
  }
  updateDataButtons();
}
function updateDataButtons() {
  $('#data-copy').disabled = !exportedData;
  $('#data-download').disabled = !exportedData;
}
$('#data-form').addEventListener('submit', event => { event.preventDefault(); convertData(); });
$('#data-form').addEventListener('input', () => {
  $('#data-safe-row').hidden = dataMode.value !== 'to-csv';
  exportedData = undefined;
  dataResult.value = '';
  dataStatus.textContent = 'Select Convert data to display the result.';
  reportChallenge(null);
  updateDataButtons();
});
$('#data-sample').addEventListener('click', () => {
  dataInput.value = dataMode.value === 'to-csv' ? '[{"item":"Pencils","count":4},{"item":"Paper","count":2}]' : 'Item,Count\nPencils,4\nPaper,2';
  convertData();
});
$('#data-copy').addEventListener('click', async () => {
  if (!exportedData) return;
  dataStatus.textContent = await copyBrowserText(exportedData.content, dataResult) ? 'Copied.' : 'Result selected. Use your device’s Copy command.';
});
$('#data-download').addEventListener('click', () => {
  if (exportedData) downloadBrowserFile('many-doors-data.' + exportedData.type, exportedData.content,
    exportedData.type === 'csv' ? 'text/csv;charset=utf-8' : 'application/json');
});
convertData();
