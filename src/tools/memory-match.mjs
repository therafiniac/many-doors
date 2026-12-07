import { $, $$ } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const symbols = [
  ['circle', '●'], ['square', '■'], ['triangle', '▲'], ['diamond', '◆'],
  ['star', '★'], ['flower', '✿'], ['clover', '♣'], ['spark', '✦'],
];
const memoryBoard = $('#memory-grid');
const memoryKey = 'many-doors:memory-records:v1';
let memoryGame;
let memoryTimer;

function shuffleDeck(deck, random = Math.random) {
  for (let index = deck.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [deck[index], deck[other]] = [deck[other], deck[index]];
  }
  return deck;
}
function readRecords() {
  try {
    const saved = JSON.parse(localStorage.getItem(memoryKey));
    return saved && typeof saved === 'object' ? saved : {};
  } catch {
    return {};
  }
}
let memoryRecords = readRecords();

function recordMemoryGame() {
  const { pairs, moves } = memoryGame;
  const previous = memoryRecords[pairs];
  if (Number.isInteger(previous) && previous <= moves) return false;
  memoryRecords[pairs] = moves;
  try {
    localStorage.setItem(memoryKey, JSON.stringify(memoryRecords));
  } catch {
    // Personal best remains available in this session when storage is unavailable.
  }
  return true;
}
function updateMemory() {
  const { pairs, moves, deck, revealed, matched } = memoryGame;
  $('#memory-matches').textContent = matched.size / 2 + ' of ' + pairs + ' pairs';
  $('#memory-moves').textContent = moves + (moves === 1 ? ' move' : ' moves');
  const best = memoryRecords[pairs];
  $('#memory-best').textContent = 'Best: ' + (Number.isInteger(best) ? best + ' moves' : '—');
  for (const card of $$('.memory-card', memoryBoard)) {
    const index = Number(card.dataset.index);
    const found = matched.has(index);
    const showing = found || revealed.includes(index);
    const [name, icon] = symbols[deck[index]];
    card.textContent = showing ? icon : '?';
    card.classList.toggle('revealed', showing);
    card.classList.toggle('matched', found);
    card.setAttribute('aria-label', 'Card ' + (index + 1) + (found ? ', matched ' + name : showing ? ', ' + name : ', hidden'));
    card.setAttribute('aria-disabled', String(found));
  }
  reportChallenge({ pairs, won: matched.size === deck.length });
}
function newMemoryGame() {
  clearTimeout(memoryTimer);
  const pairs = Number($('#memory-size').value);
  const values = Array.from({ length: pairs }, (_, index) => index);
  const deck = shuffleDeck([...values, ...values]);
  memoryGame = { pairs, deck, revealed: [], matched: new Set(), moves: 0 };
  memoryBoard.innerHTML = deck.map((_, index) => `<button type="button" class="memory-card" data-index="${index}"></button>`).join('');
  updateMemory();
  $('#memory-status').textContent = 'Choose a card to start.';
}
function flipMemoryCard(event) {
  const card = event.target.closest('.memory-card');
  if (!card) return;
  const index = Number(card.dataset.index);
  if (memoryGame.matched.has(index) || memoryGame.revealed.includes(index) || memoryGame.revealed.length === 2) return;
  const { deck, revealed, matched } = memoryGame;
  const symbol = symbols[deck[index]][0];
  revealed.push(index);
  const status = $('#memory-status');
  if (revealed.length === 1) {
    status.textContent = 'Revealed ' + symbol + '. Choose a second card.';
  } else {
    memoryGame.moves++;
    if (deck[revealed[0]] === deck[revealed[1]]) {
      for (const position of revealed) matched.add(position);
      revealed.length = 0;
      if (matched.size === deck.length) {
        const record = recordMemoryGame();
        status.textContent = 'Board complete in ' + memoryGame.moves + ' moves.' + (record ? ' New personal best!' : '');
      } else {
        status.textContent = 'Matched ' + symbol + '. Choose your next card.';
      }
    } else {
      status.textContent = 'Revealed ' + symbol + '. The two cards don’t match.';
      memoryTimer = setTimeout(() => {
        revealed.length = 0;
        updateMemory();
      }, 800);
    }
  }
  updateMemory();
}
memoryBoard.addEventListener('click', flipMemoryCard);
$('#memory-new').addEventListener('click', newMemoryGame);
$('#memory-size').addEventListener('change', newMemoryGame);
newMemoryGame();
