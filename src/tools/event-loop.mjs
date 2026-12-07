import { $, $$ } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const log = value => ({ type: 'log', value });
const task = (type, label, ...actions) => ({ type, label, actions });
const eventExamples = {
  basic: {
    code: `console.log("start");
setTimeout(() => console.log("timer"), 0);
Promise.resolve().then(() => console.log("promise"));
console.log("end");`,
    order: ['start', 'end', 'promise', 'timer'],
    actions: [log('start'), task('timer', 'timer', log('timer')), task('microtask', 'promise', log('promise')), log('end')],
  },
  nested: {
    code: `queueMicrotask(() => {
  console.log("first");
  queueMicrotask(() => console.log("nested"));
});
queueMicrotask(() => console.log("second"));`,
    order: ['first', 'second', 'nested'],
    actions: [task('microtask', 'first', log('first'), task('microtask', 'nested', log('nested'))), task('microtask', 'second', log('second'))],
  },
  timers: {
    code: `setTimeout(() => {
  console.log("first timer");
  queueMicrotask(() => console.log("microtask"));
}, 0);
setTimeout(() => console.log("second timer"), 0);`,
    order: ['first timer', 'microtask', 'second timer'],
    actions: [task('timer', 'first timer', log('first timer'), task('microtask', 'microtask', log('microtask'))), task('timer', 'second timer', log('second timer'))],
  },
};
let playback;
const correctPredictions = new Set();

function refreshPredictionChoices(expected) {
  const options = [...expected].sort().map(item => `<option value="${item}">${item}</option>`).join('');
  $('#event-prediction').innerHTML = expected.map((_, index) => `<label>Log ${index + 1}<select class="predicted-log"><option value="">Pick output</option>${options}</select></label>`).join('');
  $('#prediction-status').textContent = '';
  $('#event-check').disabled = false;
}

function checkPrediction() {
  const key = $('#event-example').value;
  const expected = eventExamples[key].order;
  const chosen = $$('.predicted-log').map(input => input.value);
  const correct = expected.every((item, index) => item === chosen[index]);
  if (correct) correctPredictions.add(key);
  reportChallenge({ correct: [...correctPredictions] });
  $('#prediction-status').textContent = correct ? 'Correct. Step through the example to see why.' :
    'Check the order again. You can change your prediction before stepping.';
}
function resetEvent() {
  const example = eventExamples[$('#event-example').value];
  playback = { current: [...example.actions], microtask: [], timer: [], output: [] };
  $('#event-code').textContent = example.code;
  refreshPredictionChoices(example.order);
  reportChallenge({ correct: [...correctPredictions] });
  renderEvent('The synchronous script is ready to run.');
}
function renderEvent(message) {
  $('#event-micro').textContent = playback.microtask.map(action => action.label).join(', ') || 'Empty';
  $('#event-timers').textContent = playback.timer.map(action => action.label).join(', ') || 'Empty';
  $('#event-output').textContent = playback.output.join('\n') || 'No output yet';
  const remaining = playback.current.length || playback.microtask.length || playback.timer.length;
  $('#event-step').disabled = !remaining;
  $('#event-status').textContent = message + (remaining ? '' : ' The example is complete.');
}
function stepEvent() {
  if (!$('#event-check').disabled) {
    $('#event-check').disabled = true;
    for (const input of $$('.predicted-log')) input.disabled = true;
    if (!$('#prediction-status').textContent) $('#prediction-status').textContent = 'Reset to make a new prediction.';
  }
  // A running script or callback finishes first. Microtasks then drain before the next timer.
  const action = playback.current.shift();
  if (action?.type === 'log') {
    playback.output.push(action.value);
    renderEvent('Printed “' + action.value + '”.');
  } else if (action) {
    playback[action.type].push(action);
    renderEvent('Queued “' + action.label + '” as a ' + action.type + '.');
  } else {
    const callback = playback.microtask.shift() ?? playback.timer.shift();
    if (!callback) return;
    playback.current = [...callback.actions];
    renderEvent('Running the “' + callback.label + '” ' + callback.type + ' callback.');
  }
}
$('#event-example').addEventListener('change', resetEvent);
$('#event-step').addEventListener('click', stepEvent);
$('#event-check').addEventListener('click', checkPrediction);
$('#event-reset').addEventListener('click', resetEvent);
$('#event-form').addEventListener('submit', event => event.preventDefault());
resetEvent();
