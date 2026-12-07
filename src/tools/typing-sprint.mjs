import { $, loadToolData, storeToolData } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const passages = {
  morning: 'The morning air felt cool as we turned onto the quiet street. A small dog watched from a sunny step. By the time we reached the park, the city had begun to wake.',
  kitchen: 'Set a bowl on the counter and measure the flour. Stir slowly, stop to scrape the sides, and fold in the fruit. Leave enough room for the batter to rise in the oven.',
  library: 'At the library, the return cart stood beside a tall window. I picked a book from its top shelf and found a note tucked inside. It held a list of places to visit.',
};
const typingKey = 'many-doors:typing:v1';
const typingInput = $('#typing-input');
let typing;
let typingStats;
let lastTypingReference;
let lastTypingText;
let typingRecords = loadToolData(typingKey, {});
function scoreTyping(typed, reference, elapsed) {
  let correct = 0;
  for (let index = 0; index < typed.length; index++) if (typed[index] === reference[index]) correct++;
  return {
    correct,
    accuracy: typed.length ? Math.round(100 * correct / typed.length) : 0,
    wpm: Math.round(correct * 12_000 / Math.max(1000, elapsed)),
  };
}
function typingRecordId() { return $('#typing-passage').value + '/' + $('#typing-limit').value; }
function resetTyping() {
  typing = { text: '', started: null, finished: null, assisted: false };
  typingInput.value = '';
  typingInput.disabled = false;
  $('#typing-message').textContent = '';
  $('#typing-passage').disabled = false;
  $('#typing-limit').disabled = false;
  renderTyping();
}
function renderTyping() {
  const limit = Number($('#typing-limit').value) * 1000;
  const reference = passages[$('#typing-passage').value];
  const elapsed = typing.started === null ? 0 : Math.min(limit, (typing.finished ?? Date.now()) - typing.started);
  typingStats = scoreTyping(typing.text, reference, elapsed);
  const best = typingRecords[typingRecordId()];
  const status = $('#typing-left');
  const remaining = Math.max(0, Math.ceil((limit - elapsed) / 1000));
  if (status.textContent !== remaining + ' s') status.textContent = remaining + ' s';
  $('#typing-speed').textContent = typingStats.wpm + ' WPM';
  $('#typing-accuracy').textContent = typing.text.length ? typingStats.accuracy + '%' : '—';
  $('#typing-best').textContent = Number.isFinite(best) ? best + ' WPM' : '—';
  $('#typing-finish').disabled = typing.started === null || typing.finished !== null;
  if (lastTypingReference !== reference || lastTypingText !== typing.text) {
    lastTypingReference = reference;
    lastTypingText = typing.text;
    const paragraph = $('#typing-reference');
    paragraph.replaceChildren();
    let segment;
    for (let index = 0; index < reference.length && index < typing.text.length; index++) {
      const style = reference[index] === typing.text[index] ? 'typing-entered' : 'typing-error';
      if (segment?.className !== style) {
        segment = document.createElement('span');
        segment.className = style;
        paragraph.append(segment);
      }
      segment.textContent += reference[index];
    }
    paragraph.append(reference.slice(typing.text.length));
  }
  reportChallenge({ ...typingStats, finished: typing.finished !== null, assisted: typing.assisted });
}
function endTyping(ended) {
  if (typing.started === null || typing.finished !== null) return;
  typing.finished = ended;
  typingInput.disabled = true;
  renderTyping();
  typingRecords = loadToolData(typingKey, typingRecords);
  const id = typingRecordId();
  if (!typing.assisted && typingStats.correct >= 40 && typingStats.accuracy >= 90 && typingStats.wpm > (typingRecords[id] ?? 0)) {
    typingRecords[id] = typingStats.wpm;
    storeToolData(typingKey, typingRecords);
    renderTyping();
  }
  $('#typing-message').textContent = 'Sprint complete. ' + typingStats.wpm + ' WPM at ' + typingStats.accuracy + '% accuracy.';
}
typingInput.addEventListener('input', event => {
  const now = Date.now();
  if (typing.started === null && !typingInput.value) return;
  typing.started ??= now;
  const deadline = typing.started + Number($('#typing-limit').value) * 1000;
  if (now >= deadline) {
    typingInput.value = typing.text;
    endTyping(deadline);
    return;
  }
  if (event.inputType === 'insertFromPaste' || event.inputType === 'insertFromDrop') typing.assisted = true;
  typing.text = typingInput.value;
  $('#typing-passage').disabled = true;
  $('#typing-limit').disabled = true;
  if (typing.text === passages[$('#typing-passage').value]) endTyping(now);
  else renderTyping();
});
$('#typing-limit').addEventListener('change', resetTyping);
$('#typing-passage').addEventListener('change', resetTyping);
$('#typing-reset').addEventListener('click', () => { resetTyping(); typingInput.focus(); });
$('#typing-finish').addEventListener('click', () => endTyping(Date.now()));
resetTyping();
setInterval(() => {
  if (typing.started === null || typing.finished !== null) return;
  const deadline = typing.started + Number($('#typing-limit').value) * 1000;
  if (Date.now() >= deadline) endTyping(deadline);
  else renderTyping();
}, 250);
