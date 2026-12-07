import { $, $$ } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const numberLevels = {
  starter: { target: 20, tiles: [2, 3, 4] },
  standard: { target: 28, tiles: [2, 4, 5, 7] },
  expert: { target: 125, tiles: [3, 5, 8, 12] },
};
const numberOps = {
  '+': (a, b) => a + b, '−': (a, b) => a - b,
  '×': (a, b) => a * b, '÷': (a, b) => a / b,
};
const numbersBoard = $('#numbers-board');
const numberLevel = $('#numbers-level');
const pastMoves = [];
const solvedNumbers = new Set();
let numberGame;

function renderNumbers(message, redraw = true) {
  const { tiles, chosen, target, moves } = numberGame;
  $('#numbers-target').value = target;
  if (redraw) {
    numbersBoard.innerHTML = tiles.map((value, index) =>
      `<button type="button" class="number-tile" data-index="${index}" aria-pressed="false">${value}</button>`).join('');
    $('#numbers-log').innerHTML = moves.map(move => `<li>${move}</li>`).join('');
  }
  for (const [index, button] of $$('.number-tile', numbersBoard).entries()) {
    button.setAttribute('aria-pressed', String(chosen.includes(index)));
  }
  for (const operation of $$('[data-num-op]')) operation.disabled = chosen.length !== 2;
  $('#numbers-undo').disabled = !pastMoves.length;
  $('#numbers-message').textContent = message;
  reportChallenge({ solved: [...solvedNumbers] });
}
function resetNumbers() {
  const level = numberLevels[numberLevel.value];
  numberGame = { target: level.target, tiles: [...level.tiles], chosen: [], moves: [] };
  pastMoves.length = 0;
  renderNumbers('Choose the first tile.');
}
numbersBoard.addEventListener('click', event => {
  const tile = event.target.closest('.number-tile');
  if (!tile) return;
  const index = Number(tile.dataset.index);
  const chosen = numberGame.chosen;
  if (chosen.includes(index)) chosen.splice(chosen.indexOf(index), 1);
  else if (chosen.length === 2) chosen[1] = index;
  else chosen.push(index);
  renderNumbers(chosen.length === 2 ? 'Choose an operation, in the order selected.' : 'Choose another tile.', false);
});
for (const operation of $$('[data-num-op]')) operation.addEventListener('click', () => {
  const symbol = operation.dataset.numOp;
  const { tiles, chosen, moves, target } = numberGame;
  if (chosen.length !== 2) return;
  const [a, b] = chosen.map(index => tiles[index]);
  const result = numberOps[symbol](a, b);
  if (!Number.isInteger(result) || result <= 0) {
    renderNumbers('That operation doesn’t produce a positive whole number.', false);
    return;
  }
  pastMoves.push(structuredClone(numberGame));
  numberGame.tiles = [...tiles.filter((_, index) => !chosen.includes(index)), result];
  numberGame.moves = [...moves, a + ' ' + symbol + ' ' + b + ' = ' + result];
  numberGame.chosen = [];
  if (numberGame.tiles.length === 1 && result === target) {
    solvedNumbers.add(numberLevel.value);
    renderNumbers('Target reached. Try another puzzle or check the challenge.');
    $('#numbers-undo').focus();
  } else if (numberGame.tiles.length === 1) {
    renderNumbers('The last tile is ' + result + '. Undo a move and try again.');
    $('#numbers-undo').focus();
  } else {
    renderNumbers('Choose two remaining tiles.');
    $('.number-tile', numbersBoard)?.focus();
  }
});
$('#numbers-undo').addEventListener('click', () => {
  if (!pastMoves.length) return;
  numberGame = pastMoves.pop();
  renderNumbers('Last calculation undone.');
  $('.number-tile', numbersBoard)?.focus();
});
numberLevel.addEventListener('change', resetNumbers);
$('#numbers-reset').addEventListener('click', resetNumbers);
resetNumbers();
