import { $, $$ } from '../app/playground-ui.mjs';

const nodes = $$('[data-event-node]');
const middle = $('[data-event-node="Middle container"]');
const stop = $('#event-stop');
const status = $('#dom-event-status');
const back = $('#dom-event-back');
const step = $('#dom-event-step');
const detail = $('#dom-event-detail');
const order = $('#dom-event-order');
const traces = new WeakMap();
let calls = [];
let current = -1;

function showCurrent() {
  const call = calls[current];
  for (const node of nodes) node.classList.toggle('event-node-active', call?.node === node);
  for (const [index, row] of [...order.children].entries()) {
    if (index === current) row.setAttribute('aria-current', 'step');
    else row.removeAttribute('aria-current');
  }
  detail.hidden = !call;
  back.setAttribute('aria-disabled', String(current < 0));
  step.setAttribute('aria-disabled', String(current >= calls.length - 1));
  if (!call) {
    status.textContent = 'Captured ' + calls.length + ' handler calls. Choose Step to replay them.';
    return;
  }
  $('#dom-event-phase').textContent = call.phase;
  $('#dom-event-target').textContent = call.target.dataset.eventNode;
  $('#dom-event-current').textContent = call.node.dataset.eventNode;
  status.textContent = 'Handler ' + (current + 1) + ' of ' + calls.length + '.'
    + (call.stopped ? ' Propagation stopped at the middle container.' : '');
}

function register(node, capture) {
  node.addEventListener('click', event => {
    const target = event.target.closest('button[data-event-node]');
    if (!target) return;
    if (!traces.has(event)) {
      const trace = [];
      traces.set(event, trace);
      // Wait until the browser has finished dispatching the click to every listener.
      setTimeout(() => {
        calls = trace;
        current = -1;
        order.replaceChildren(...calls.map(call => {
          const item = document.createElement('li');
          item.textContent = call.node.dataset.eventNode + ' · ' + call.phase;
          return item;
        }));
        order.hidden = false;
        showCurrent();
      });
    }
    const listener = capture ? 'capture' : 'bubble';
    const currentTarget = event.currentTarget;
    const phase = event.eventPhase === Event.AT_TARGET
      ? 'At target · ' + listener + ' listener' : capture ? 'Capture' : 'Bubble';
    const stopped = currentTarget === middle && stop.value === listener;
    traces.get(event).push({ node: currentTarget, target, phase, stopped });
    if (stopped) event.stopPropagation();
  }, capture);
}
for (const node of nodes) {
  register(node, true);
  register(node, false);
}
step.addEventListener('click', () => {
  if (current >= calls.length - 1) return;
  current++;
  showCurrent();
});
back.addEventListener('click', () => {
  if (current < 0) return;
  current--;
  showCurrent();
});
