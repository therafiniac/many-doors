import { $ } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';
import { detectDelimiter, parseDelimited } from '../lib/delimited.mjs';

const maxCsvLength = 500_000;
const csvPageSize = 40;
const csvInput = $('#csv-input');
let parsedCsv;
let csvPage = 0;
let csvFileRequest = 0;

function showCsvError(message) {
  parsedCsv = undefined;
  $('#csv-table').replaceChildren();
  $('#csv-status').textContent = message;
  $('#csv-prev').disabled = true;
  $('#csv-next').disabled = true;
  reportChallenge(null);
}
function loadCsv() {
  if (!csvInput.value.trim()) { showCsvError('Open a file or paste delimited text.'); return; }
  if (csvInput.value.length > maxCsvLength) { showCsvError('The input exceeds the 500 kB file limit.'); return; }
  const option = $('#csv-delimiter').value;
  const delimiter = option === 'auto' ? detectDelimiter(csvInput.value) : option === 'tab' ? '\t' : option;
  try {
    const rows = parseDelimited(csvInput.value, delimiter);
    const columns = rows.reduce((maximum, row) => Math.max(maximum, row.length), 0);
    const headings = $('#csv-header').checked ? rows.shift() : [];
    const searchText = rows.map(row => row.join(' ').toLowerCase());
    parsedCsv = { rows, columns, headings, searchText, delimiter };
    csvPage = 0;
    renderCsv();
  } catch (error) {
    showCsvError(error.message);
  }
}
function renderCsv() {
  if (!parsedCsv) return;
  const { rows, columns, headings, searchText, delimiter } = parsedCsv;
  const words = $('#csv-search').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = rows.filter((_, index) => words.every(word => searchText[index].includes(word)));
  csvPage = Math.max(0, Math.min(csvPage, Math.ceil(matches.length / csvPageSize) - 1));
  const first = csvPage * csvPageSize;
  const visible = matches.slice(first, first + csvPageSize);
  const table = $('#csv-table');
  table.replaceChildren();
  const header = table.createTHead().insertRow();
  for (let index = 0; index < columns; index++) {
    const cell = document.createElement('th');
    cell.scope = 'col';
    cell.textContent = headings[index] || 'Column ' + (index + 1);
    header.append(cell);
  }
  const body = table.createTBody();
  for (const row of visible) {
    const line = body.insertRow();
    for (let index = 0; index < columns; index++) line.insertCell().textContent = row[index] ?? '';
  }
  $('#csv-prev').disabled = csvPage <= 0;
  $('#csv-next').disabled = first + csvPageSize >= matches.length;
  $('#csv-status').textContent = matches.length ? 'Rows ' + (first + 1) + '–' + (first + visible.length) + ' of ' + matches.length + ' matching · ' + rows.length + ' loaded' : 'No rows match.';
  reportChallenge({ total: rows.length, filtered: matches.length, searched: words.length > 0, delimiter });
}
$('#csv-file').addEventListener('change', async event => {
  const file = event.target.files[0];
  const request = ++csvFileRequest;
  if (!file) return;
  if (file.size > maxCsvLength) { showCsvError('Choose a file smaller than 500 kB.'); return; }
  try {
    const input = await file.text();
    if (request !== csvFileRequest) return;
    csvInput.value = input;
    loadCsv();
  } catch {
    if (request === csvFileRequest) showCsvError('The file could not be read.');
  }
});
csvInput.addEventListener('input', () => {
  csvFileRequest++;
  showCsvError('Select View table to apply your changes.');
});
$('#csv-load').addEventListener('click', loadCsv);
$('#csv-delimiter').addEventListener('change', loadCsv);
$('#csv-header').addEventListener('change', loadCsv);
$('#csv-search').addEventListener('input', () => { csvPage = 0; renderCsv(); });
$('#csv-prev').addEventListener('click', () => { csvPage--; renderCsv(); });
$('#csv-next').addEventListener('click', () => { csvPage++; renderCsv(); });
loadCsv();
