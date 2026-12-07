import { $, loadToolData, storeToolData } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const flashKey = 'many-doors:flashcards:v1';
const flashExamples = [
  { prompt: 'What is 7 × 8?', answer: '56' },
  { prompt: 'What is ¼ in decimal form?', answer: '0.25' },
  { prompt: 'What is the sum of the angles of a triangle on a flat plane?', answer: '180°' },
];
const savedFlash = loadToolData(flashKey, flashExamples);
const flashDeck = Array.isArray(savedFlash) ? savedFlash : structuredClone(flashExamples);
let flashQueue = [];
let flashRevealed = false;
let flashRetried = 0;
let flashKnown = 0;

function renderFlash() {
  const active = flashQueue[0];
  $('#flash-progress').textContent = flashQueue.length + ' left in this review · ' + flashKnown + ' recalled';
  $('#flash-prompt').textContent = active?.prompt ?? (flashDeck.length ? 'Review complete.' : 'Add a card to begin.');
  $('#flash-revealed').hidden = !active || !flashRevealed;
  $('#flash-revealed').textContent = active && flashRevealed ? active.answer : '';
  $('#flash-reveal').hidden = !active || flashRevealed;
  $('#flash-again').hidden = !active || !flashRevealed;
  $('#flash-known').hidden = !active || !flashRevealed;
  $('#flash-restart').disabled = !flashDeck.length;
  reportChallenge({ count: flashDeck.length, recalled: flashKnown, retries: flashRetried, complete: flashDeck.length > 0 && !flashQueue.length });
}
function restartFlash() {
  flashQueue = [...flashDeck];
  flashRevealed = false;
  flashRetried = 0;
  flashKnown = 0;
  $('#flash-message').textContent = '';
  renderFlash();
}
function showFlashDeck() {
  const list = $('#flash-cards');
  list.replaceChildren();
  $('#flash-summary').textContent = 'Manage cards (' + flashDeck.length + ')';
  $('#flash-add').disabled = flashDeck.length >= 60;
  storeToolData(flashKey, flashDeck);
  for (const [index, card] of flashDeck.entries()) {
    const item = document.createElement('li');
    const label = document.createElement('span');
    const remove = document.createElement('button');
    label.textContent = card.prompt;
    remove.textContent = 'Remove';
    remove.className = 'button button-subtle';
    remove.type = 'button';
    remove.setAttribute('aria-label', 'Remove card: ' + card.prompt);
    remove.addEventListener('click', () => {
      flashDeck.splice(index, 1);
      showFlashDeck();
      restartFlash();
      $('#flash-question').focus();
    });
    item.append(label, remove);
    list.append(item);
  }
}
$('#flash-form').addEventListener('submit', event => {
  event.preventDefault();
  const prompt = $('#flash-question').value.trim();
  const answer = $('#flash-answer').value.trim();
  if (!prompt || !answer || flashDeck.length >= 60) return;
  flashDeck.push({ prompt, answer });
  $('#flash-form').reset();
  showFlashDeck();
  restartFlash();
  $('#flash-question').focus();
});
$('#flash-reveal').addEventListener('click', () => {
  flashRevealed = true;
  renderFlash();
  $('#flash-message').textContent = 'Answer: ' + flashQueue[0].answer;
  $('#flash-known').focus();
});
for (const [button, retry] of [['#flash-again', true], ['#flash-known', false]]) {
  $(button).addEventListener('click', () => {
    if (!flashRevealed || !flashQueue.length) return;
    const card = flashQueue.shift();
    if (retry) { flashQueue.push(card); flashRetried++; }
    else flashKnown++;
    flashRevealed = false;
    renderFlash();
    $('#flash-message').textContent = !flashQueue.length ? 'You finished this deck.' :
      retry ? 'Card added to the end of this review.' : 'Card recalled. Try the next one.';
    $(flashQueue.length ? '#flash-reveal' : '#flash-restart').focus();
  });
}
$('#flash-restart').addEventListener('click', restartFlash);
showFlashDeck();
restartFlash();
