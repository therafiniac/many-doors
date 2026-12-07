import { $, numberValue, loadToolData, storeToolData } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const focusKey = 'many-doors:focus:v1';
const minuteMs = 60_000;
const defaultFocus = { phase: 'focus', focus: 25, break: 5, focused: 0, breaks: 0, remaining: 25 * minuteMs, deadline: null, started: false };
const savedFocus = loadToolData(focusKey, defaultFocus);
let focusSession = savedFocus && (savedFocus.phase === 'focus' || savedFocus.phase === 'break')
  ? { ...defaultFocus, ...savedFocus } : { ...defaultFocus };
const focusLength = $('#focus-minutes');
const breakLength = $('#focus-break');
focusLength.value = focusSession.focus;
breakLength.value = focusSession.break;

function focusDuration() {
  return focusSession[focusSession.phase] * minuteMs;
}
function showFocus() {
  const running = focusSession.deadline !== null;
  const remaining = running ? Math.max(0, focusSession.deadline - Date.now()) : focusSession.remaining;
  const seconds = Math.ceil(remaining / 1000);
  const display = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  if ($('#focus-remaining').value !== display) $('#focus-remaining').value = display;
  $('#focus-progress').value = 1 - remaining / focusDuration();
  $('#focus-phase').textContent = focusSession.phase === 'focus' ? 'Focus session' : 'Break';
  $('#focus-toggle').textContent = running ? 'Pause' : focusSession.started ? 'Resume' : 'Start';
  $('#focus-toggle').disabled = !focusSession.started && ![focusLength, breakLength].every(input => input.validity.valid);
  focusLength.disabled = focusSession.started;
  breakLength.disabled = focusSession.started;
  $('#focus-count').textContent = focusSession.focused;
  $('#break-count').textContent = focusSession.breaks;
  reportChallenge({ focused: focusSession.focused, breaks: focusSession.breaks });
}
function persistFocus() {
  storeToolData(focusKey, focusSession);
  showFocus();
}
function tickFocus() {
  if (focusSession.deadline === null) return;
  if (Date.now() < focusSession.deadline) {
    showFocus();
    return;
  }
  const wasFocus = focusSession.phase === 'focus';
  if (wasFocus) focusSession.focused++;
  else focusSession.breaks++;
  focusSession.phase = wasFocus ? 'break' : 'focus';
  focusSession.started = false;
  focusSession.deadline = null;
  focusSession.remaining = focusDuration();
  $('#focus-message').textContent = wasFocus ? 'Focus session complete. Your break is ready.' : 'Break complete. Start another focus session when you’re ready.';
  persistFocus();
}
$('#focus-toggle').addEventListener('click', () => {
  if (focusSession.deadline !== null) {
    if (focusSession.deadline <= Date.now()) { tickFocus(); return; }
    focusSession.remaining = focusSession.deadline - Date.now();
    focusSession.deadline = null;
    $('#focus-message').textContent = 'Paused.';
  } else {
    focusSession.deadline = Date.now() + focusSession.remaining;
    focusSession.started = true;
    $('#focus-message').textContent = '';
  }
  persistFocus();
});
$('#focus-reset').addEventListener('click', () => {
  focusSession.remaining = focusDuration();
  focusSession.deadline = null;
  focusSession.started = false;
  focusLength.value = focusSession.focus;
  breakLength.value = focusSession.break;
  $('#focus-message').textContent = 'Current session reset.';
  persistFocus();
});
$('#focus-form').addEventListener('input', () => {
  const [focus, pause] = [focusLength, breakLength].map(numberValue);
  if (!focusSession.started && Number.isFinite(focus) && Number.isFinite(pause)) {
    Object.assign(focusSession, { focus, break: pause });
    focusSession.remaining = focusDuration();
    persistFocus();
  } else {
    showFocus();
  }
});
$('#focus-form').addEventListener('submit', event => event.preventDefault());
tickFocus();
showFocus();
setInterval(tickFocus, 250);
