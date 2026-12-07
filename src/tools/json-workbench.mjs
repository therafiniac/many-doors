import { $ } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const jsonInput = $('#json-input');
const jsonStatus = $('#json-status');
const jsonEncoder = new TextEncoder();
let previousJson;
let jsonAction = '';
let jsonSaved = 0;
function jsonTokens(source) {
  return source.match(/"(?:\\[\s\S]|[^"\\])*"|[\[\]{},:]|[^\s\[\]{},:]+/g) ?? [];
}
function formatJson(source, compact = false) {
  const tokens = jsonTokens(source);
  if (compact) return tokens.join('');
  let depth = 0;
  return tokens.map((token, index) => {
    const opener = token === '{' || token === '[';
    const closer = token === '}' || token === ']';
    if (opener) {
      depth++;
      const next = tokens[index + 1];
      return token + (next === '}' || next === ']' ? '' : '\n' + '  '.repeat(depth));
    }
    if (closer) {
      depth--;
      const previous = tokens[index - 1];
      return (previous === '{' || previous === '[' ? '' : '\n' + '  '.repeat(depth)) + token;
    }
    if (token === ',') return ',\n' + '  '.repeat(depth);
    if (token === ':') return ': ';
    return token;
  }).join('');
}
function readJson() {
  const source = jsonInput.value;
  const bytes = jsonEncoder.encode(source).length;
  $('#json-stats').textContent = bytes + ' UTF-8 bytes · ' + (source ? source.split('\n').length : 0) + ' lines';
  $('#json-undo').disabled = previousJson === undefined;
  try {
    JSON.parse(source);
    jsonStatus.textContent = 'Valid JSON.';
    reportChallenge({ action: jsonAction, saved: jsonSaved, multiline: source.includes('\n') });
    return true;
  } catch (error) {
    jsonStatus.textContent = source.trim() ? error.message : 'Enter JSON to check it.';
    reportChallenge(null);
    return false;
  }
}
function changeJson(compact) {
  if (!readJson()) return;
  const original = jsonInput.value;
  const nesting = jsonTokens(original).reduce((state, token) => {
    const depth = state.depth + (token === '[' || token === '{' ? 1 : token === ']' || token === '}' ? -1 : 0);
    return { depth, max: Math.max(depth, state.max) };
  }, { depth: 0, max: 0 }).max;
  if (!compact && nesting > 80) {
    jsonStatus.textContent = 'This input is too deeply nested for pretty formatting.';
    return;
  }
  const changed = formatJson(original, compact);
  if (changed.length > jsonInput.maxLength) {
    jsonStatus.textContent = 'The formatted result would exceed the editor size limit.';
    return;
  }
  if (original !== changed) previousJson = original;
  jsonInput.value = changed;
  jsonAction = compact ? 'minify' : 'format';
  jsonSaved = jsonEncoder.encode(original).length - jsonEncoder.encode(changed).length;
  readJson();
  jsonStatus.textContent = compact ? 'Valid JSON, minified.' : 'Valid JSON, formatted.';
}
$('#json-format').addEventListener('click', () => changeJson(false));
$('#json-minify').addEventListener('click', () => changeJson(true));
$('#json-undo').addEventListener('click', () => {
  if (previousJson === undefined) return;
  jsonInput.value = previousJson;
  resetJsonState();
});
function resetJsonState() {
  previousJson = undefined;
  jsonAction = '';
  jsonSaved = 0;
  readJson();
}
jsonInput.addEventListener('input', resetJsonState);
$('#json-copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(jsonInput.value); jsonStatus.textContent = 'Copied.'; }
  catch { jsonInput.select(); jsonStatus.textContent = 'JSON selected. Use your device’s Copy command.'; }
});
readJson();
