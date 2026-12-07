import { $, $$ } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const textInput = $('#text-input');
const textStatus = $('#text-status');
const textUndo = $('[data-text-action="undo"]');
const wordScanner = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(undefined, { granularity: 'word' }) : null;
const characterScanner = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter() : null;
let textPrevious;
let textAction;
let removedLines = 0;

function textCounts(value) {
  let words = 0;
  let chars = 0;
  if (wordScanner) {
    for (const item of wordScanner.segment(value)) if (item.isWordLike) words++;
  } else {
    words = value.match(/[\p{L}\p{N}]+/gu)?.length ?? 0;
  }
  for (const _ of characterScanner ? characterScanner.segment(value) : value) chars++;
  return { words, chars, lines: value ? value.split('\n').length : 0 };
}
function updateText() {
  const { words, chars, lines } = textCounts(textInput.value);
  $('#text-words').textContent = words + (words === 1 ? ' word' : ' words');
  $('#text-chars').textContent = chars + (chars === 1 ? ' character' : ' characters');
  $('#text-lines').textContent = lines + (lines === 1 ? ' line' : ' lines');
  textUndo.disabled = textPrevious === undefined;
  reportChallenge({ words, lines, action: textAction, removedLines });
}
const localeSort = new Intl.Collator(undefined, { numeric: true });
const transformations = {
  uppercase: value => value.toLocaleUpperCase(),
  lowercase: value => value.toLocaleLowerCase(),
  clean: value => value.split('\n').map(line => line.trim()).filter(Boolean).join('\n'),
  dedupe: value => [...new Set(value.split('\n'))].join('\n'),
  sort: value => value.split('\n').sort(localeSort.compare).join('\n'),
};
for (const button of $$('[data-text-action]')) button.addEventListener('click', () => {
  const action = button.dataset.textAction;
  if (action === 'undo') {
    if (textPrevious === undefined) return;
    textInput.value = textPrevious;
    textPrevious = undefined;
    textAction = '';
    removedLines = 0;
    textStatus.textContent = 'Previous text restored.';
  } else {
    const original = textInput.value;
    const changed = transformations[action](original);
    if (changed === original) {
      textStatus.textContent = 'No changes needed.';
      return;
    }
    if (changed.length > textInput.maxLength) {
      textStatus.textContent = 'That change would exceed the text limit.';
      return;
    }
    textPrevious = original;
    textInput.value = changed;
    textAction = action;
    removedLines = original.split('\n').length - changed.split('\n').length;
    textStatus.textContent = 'Text updated.';
  }
  updateText();
});
textInput.addEventListener('input', () => {
  textPrevious = undefined;
  textAction = '';
  removedLines = 0;
  textStatus.textContent = '';
  updateText();
});
$('#text-copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(textInput.value);
    textStatus.textContent = 'Copied.';
  } catch {
    textInput.select();
    textStatus.textContent = 'Text selected. Use your device’s Copy command.';
  }
});
updateText();
