import { $ } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

function tossCoins(tosses, random = Math.random) {
  let heads = 0;
  for (let index = 0; index < tosses; index++) if (random() < .5) heads++;
  return { heads, tails: tosses - heads };
}
const coinForm = $('#coin-form');
let coinTrials = 0;
let coinTotal = 0;
let coinHeads = 0;
const recentTrials = [];

function recordTrial(tosses, heads) {
  coinTrials++;
  coinTotal += tosses;
  coinHeads += heads;
  recentTrials.unshift({ tosses, heads });
  if (recentTrials.length > 5) recentTrials.pop();
  $('#coin-cumulative').textContent = coinTrials + (coinTrials === 1 ? ' trial' : ' trials') + ' · ' +
    coinTotal + ' tosses · ' + (100 * coinHeads / coinTotal).toFixed(1) + '% heads overall';
  $('#coin-history').innerHTML = recentTrials.map(trial =>
    `<li>${trial.tosses} tosses · ${trial.heads} heads</li>`).join('');
  reportChallenge({ lastTosses: tosses, trials: coinTrials, total: coinTotal });
}
function showCoinCounts({ heads, tails }) {
  const total = heads + tails;
  for (const [label, count] of Object.entries({ heads, tails })) {
    const percentage = total ? 100 * count / total : 0;
    $('#' + label + '-label').textContent = total ? count + ' (' + percentage.toFixed(1) + '%)' : '0';
    $('#' + label + '-bar').style.width = percentage + '%';
  }
}
coinForm.addEventListener('submit', event => {
  event.preventDefault();
  const tosses = Number($('#coin-tosses').value);
  const counts = tossCoins(tosses);
  const winner = counts.heads === counts.tails ? 'tie' : counts.heads > counts.tails ? 'heads' : 'tails';
  const matches = winner === $('#coin-prediction').value;
  showCoinCounts(counts);
  recordTrial(tosses, counts.heads);
  $('#coin-result').textContent = counts.heads + ' heads and ' + counts.tails + ' tails. ' +
    (matches ? 'Your prediction matched this trial.' : 'Try again with a new prediction.');
});
coinForm.addEventListener('reset', () => {
  showCoinCounts({ heads: 0, tails: 0 });
  coinTrials = 0;
  coinTotal = 0;
  coinHeads = 0;
  recentTrials.length = 0;
  $('#coin-cumulative').textContent = 'No trials yet.';
  $('#coin-history').textContent = '';
  reportChallenge(null);
  $('#coin-result').textContent = 'Choose a prediction and run a trial.';
});
