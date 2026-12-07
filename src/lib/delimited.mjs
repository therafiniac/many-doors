export function detectDelimiter(source) {
  const counts = { ',': 0, '\t': 0, ';': 0 };
  let quoted = false;
  for (const character of source) {
    if (character === '"') quoted = !quoted;
    else if (!quoted && (character === '\r' || character === '\n')) break;
    else if (!quoted && Object.hasOwn(counts, character)) counts[character]++;
  }
  return Object.keys(counts).reduce((best, character) => counts[character] > counts[best] ? character : best, ',');
}
export function parseDelimited(source, delimiter) {
  const text = source.replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  let afterQuote = false;
  function finishCell() {
    row.push(cell);
    if (row.length > 100) throw new Error('The table has more than 100 columns.');
    cell = '';
    afterQuote = false;
  }
  function finishRow() {
    finishCell();
    rows.push(row);
    if (rows.length > 5000) throw new Error('The table has more than 5,000 rows.');
    row = [];
  }
  for (let index = 0; index < text.length; index++) {
    const character = text[index];
    if (quoted) {
      if (character !== '"') cell += character;
      else if (text[index + 1] === '"') { cell += '"'; index++; }
      else { quoted = false; afterQuote = true; }
    } else if (character === delimiter) {
      finishCell();
    } else if (character === '\n' || character === '\r') {
      finishRow();
      if (character === '\r' && text[index + 1] === '\n') index++;
    } else if (character === '"' && !cell && !afterQuote) {
      quoted = true;
    } else if (afterQuote) {
      if (character !== ' ') throw new Error('Unexpected text after a closing quote on row ' + (rows.length + 1) + '.');
    } else if (character === '"') {
      throw new Error('An unescaped quote appears on row ' + (rows.length + 1) + '.');
    } else {
      cell += character;
    }
  }
  if (quoted) throw new Error('A quoted cell has no closing quote.');
  if (cell.length || afterQuote || row.length) finishRow();
  return rows;
}

export function serializeCsv(rows, safe = false) {
  return rows.map(row => row.map(value => {
    const raw = value == null ? '' : String(value);
    const text = safe && typeof value === 'string' && /^[\s\uFEFF]*[=+@-]/u.test(raw) ? "'" + raw : raw;
    return /[",\r\n]/.test(text) ? '"' + text.replaceAll('"', '""') + '"' : text;
  }).join(',')).join('\r\n');
}
