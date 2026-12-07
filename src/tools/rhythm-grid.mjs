import { $, $$ } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const instruments = ['Kick', 'Snare', 'Hi-hat'];
const subdivisionCount = 8;
const starterPattern = [
  [true, false, false, false, true, false, false, false],
  [false, false, true, false, false, false, true, false],
  [false, true, false, false, false, true, false, false],
];
const beatGrid = $('#beat-grid');
const playButton = $('#rhythm-play');
let pattern = starterPattern.map(row => [...row]);
let audioContext;
let noise;
let playbackTimer;
let loopActive = false;
let nextColumn = 0;
let run = 0;
let playedPattern = false;
const presets = {
  rock: [[0, 3, 4], [2, 6], [0, 1, 2, 3, 4, 5, 6, 7]],
  half: [[0, 6], [4], [0, 2, 4, 6]],
};

function rhythmChallenge() {
  const [kick, snare, hat] = pattern;
  reportChallenge({ played: playedPattern, kick, snare, hat });
}

function setPreset(name) {
  pattern = presets[name].map(row => Array.from({ length: subdivisionCount }, (_, step) => row.includes(step)));
  playedPattern = false;
  paintPads();
  rhythmChallenge();
  $('#rhythm-status').textContent = (name === 'rock' ? 'Rock' : 'Half-time') + ' preset loaded.';
}

beatGrid.innerHTML = `<div class="beat-row" aria-hidden="true"><span></span>${Array.from({ length: subdivisionCount }, (_, step) =>
  `<span class="beat-col">${step % 2 ? '&amp;' : step / 2 + 1}</span>`).join('')}</div>` +
  instruments.map((name, index) => `<div class="beat-row"><span>${name}</span>${pattern[index].map((_, step) =>
    `<button type="button" class="beat-pad" data-instrument="${index}" data-step="${step}" aria-label="${name}, beat ${Math.floor(step / 2) + 1}${step % 2 ? ', offbeat' : ''}" aria-pressed="false"></button>`).join('')}</div>`).join('');
const pads = $$('.beat-pad', beatGrid);

function paintPads(column = -1) {
  for (const pad of pads) {
    const { instrument, step } = pad.dataset;
    const active = pattern[instrument][step];
    pad.setAttribute('aria-pressed', String(active));
    pad.textContent = active ? '•' : '';
    pad.classList.toggle('playing', Number(step) === column);
  }
}
function prepareNoise() {
  const length = Math.round(audioContext.sampleRate * .18);
  noise = audioContext.createBuffer(1, length, audioContext.sampleRate);
  const values = noise.getChannelData(0);
  for (let index = 0; index < length; index++) values[index] = Math.random() * 2 - 1;
}
function sound(instrument) {
  if (audioContext?.state !== 'running') return;
  const time = audioContext.currentTime;
  const voice = audioContext.createGain();
  voice.connect(audioContext.destination);
  const duration = [.16, .13, .06][instrument];
  voice.gain.setValueAtTime([.32, .17, .07][instrument], time);
  voice.gain.exponentialRampToValueAtTime(.001, time + duration);
  let source;
  if (instrument === 0) {
    source = audioContext.createOscillator();
    source.frequency.setValueAtTime(145, time);
    source.frequency.exponentialRampToValueAtTime(42, time + duration);
    source.connect(voice);
  } else {
    source = audioContext.createBufferSource();
    source.buffer = noise;
    const filter = audioContext.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = instrument === 1 ? 1050 : 5400;
    source.connect(filter);
    filter.connect(voice);
  }
  source.start(time);
  source.stop(time + duration);
}
function playStep() {
  if (!loopActive) return;
  playedPattern = true;
  rhythmChallenge();
  pattern.forEach((row, instrument) => { if (row[nextColumn]) sound(instrument); });
  paintPads(nextColumn);
  nextColumn = (nextColumn + 1) % subdivisionCount;
  playbackTimer = setTimeout(playStep, 30_000 / Number($('#rhythm-bpm').value));
}
function stopLoop() {
  run++;
  loopActive = false;
  clearTimeout(playbackTimer);
  nextColumn = 0;
  playButton.textContent = 'Play';
  paintPads();
}
playButton.addEventListener('click', async () => {
  if (loopActive) {
    stopLoop();
    $('#rhythm-status').textContent = 'Playback stopped.';
    return;
  }
  loopActive = true;
  const currentRun = ++run;
  playButton.textContent = 'Stop';
  const Audio = window.AudioContext ?? window.webkitAudioContext;
  try {
    if (Audio) {
      audioContext ??= new Audio();
      if (!noise) prepareNoise();
      await audioContext.resume();
    }
  } catch {
    // The playhead still demonstrates the pattern if sound cannot start.
  }
  if (!loopActive || currentRun !== run) return;
  $('#rhythm-status').textContent = audioContext?.state === 'running' ? 'Playing your pattern.' : 'Playing silently. Audio is unavailable in this browser.';
  playStep();
});
beatGrid.addEventListener('click', event => {
  const pad = event.target.closest('.beat-pad');
  if (!pad) return;
  const { instrument, step } = pad.dataset;
  pattern[instrument][step] = !pattern[instrument][step];
  playedPattern = false;
  rhythmChallenge();
  paintPads(loopActive ? (nextColumn + subdivisionCount - 1) % subdivisionCount : -1);
});
$('#rhythm-bpm').addEventListener('input', () => { $('#rhythm-bpm-value').value = $('#rhythm-bpm').value; });
$('#rhythm-clear').addEventListener('click', () => {
  pattern = instruments.map(() => Array(subdivisionCount).fill(false));
  playedPattern = false;
  rhythmChallenge();
  paintPads(loopActive ? (nextColumn + subdivisionCount - 1) % subdivisionCount : -1);
  $('#rhythm-status').textContent = 'Pattern cleared.';
});
$('#rhythm-reset').addEventListener('click', () => {
  pattern = starterPattern.map(row => [...row]);
  playedPattern = false;
  rhythmChallenge();
  stopLoop();
  $('#rhythm-bpm').value = '100';
  $('#rhythm-bpm-value').value = '100';
  $('#rhythm-status').textContent = 'Starter pattern restored.';
});
$('#rhythm-rock').addEventListener('click', () => setPreset('rock'));
$('#rhythm-half').addEventListener('click', () => setPreset('half'));
window.addEventListener('pagehide', stopLoop);
rhythmChallenge();
paintPads();
