import { fileStem } from '../app/file-workflow.mjs';
import { detectDelimiter, parseDelimited, serializeCsv } from './delimited.mjs';

export async function cleanCsv([file], values) {
  let source;
  try {
    source = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
  } catch {
    throw new Error('Save this file as UTF-8 CSV and try again.');
  }
  const option = values.get('delimiter');
  const delimiter = option === 'auto' ? detectDelimiter(source) : option === 'tab' ? '\t' : option;
  let rows = parseDelimited(source, delimiter);
  if (!rows.length) throw new Error('The file has no rows.');
  const width = Math.max(...rows.map(row => row.length));
  const trim = values.has('trim');
  rows = rows.map(row => Array.from({ length: width }, (_, index) =>
    trim ? (row[index] ?? '').trim() : row[index] ?? ''));
  const header = values.has('header') ? rows.shift() : null;
  const before = rows.length;
  if (values.has('remove-blank')) rows = rows.filter(row => row.some(cell => cell.trim()));
  if (values.has('remove-duplicates')) {
    const seen = new Set();
    rows = rows.filter(row => {
      const key = JSON.stringify(row);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }
  const table = header ? [header, ...rows] : rows;
  if (!table.length) return { downloads: [], message: 'No rows remain after cleanup.' };
  const columns = values.has('remove-empty-columns')
    ? Array.from({ length: width }, (_, index) => index).filter(index => table.some(row => row[index].trim()))
    : Array.from({ length: width }, (_, index) => index);
  if (!columns.length) return { downloads: [], message: 'No columns remain after cleanup.' };
  const text = serializeCsv(table.map(row => columns.map(index => row[index])), values.has('safe-cells'));
  return {
    text,
    downloads: [{ name: fileStem(file.name) + '-clean.csv', blob: new Blob([text + '\r\n'], { type: 'text/csv;charset=utf-8' }) }],
    message: 'Kept ' + rows.length + ' of ' + before + (header ? ' data rows' : ' rows') + ' · ' + columns.length + ' columns.',
  };
}
