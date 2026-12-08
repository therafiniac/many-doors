import { $ } from '../app/playground-ui.mjs';
import { fileStem } from '../app/file-workflow.mjs';
import { encodeTrimmedWave } from '../lib/audio-wave.mjs';

const maxDuration = 600;
const maxBytes = 20_000_000;
const form = $('#audio-form');
const fileInput = $('#audio-file');
const settings = $('#audio-settings');
const start = $('#audio-start');
const end = $('#audio-end');
const status = $('#audio-status');
const original = $('#audio-original');
const player = $('#audio-player');
const trimmed = $('#audio-trimmed');
const preview = $('#audio-result');
const download = $('#audio-download');
let source;
let sourceUrl;
let resultUrl;
let revision = 0;

function clearResult() {
  if (resultUrl) URL.revokeObjectURL(resultUrl);
  resultUrl = undefined;
  preview.removeAttribute('src');
  preview.load();
  download.removeAttribute('href');
  trimmed.hidden = true;
}

function clearSource() {
  clearResult();
  if (sourceUrl) URL.revokeObjectURL(sourceUrl);
  sourceUrl = undefined;
  player.removeAttribute('src');
  player.load();
  original.hidden = true;
  settings.disabled = true;
  source = undefined;
}

async function readDuration(url) {
  const probe = new Audio();
  probe.preload = 'metadata';
  try {
    return await new Promise((resolve, reject) => {
      probe.addEventListener('loadedmetadata', () => resolve(probe.duration), { once: true });
      probe.addEventListener('error', () => reject(new Error('This browser could not open the audio file.')), { once: true });
      probe.src = url;
    });
  } finally {
    probe.removeAttribute('src');
    probe.load();
  }
}

fileInput.addEventListener('change', async () => {
  const request = ++revision;
  clearSource();
  const [file] = fileInput.files;
  if (!file) {
    status.textContent = 'Choose an audio file to begin.';
    return;
  }
  if (!file.size || file.size > maxBytes) {
    status.textContent = 'Choose a nonempty audio file up to 20 MB.';
    return;
  }
  status.textContent = 'Opening audio…';
  sourceUrl = URL.createObjectURL(file);
  try {
    const duration = await readDuration(sourceUrl);
    if (request !== revision) return;
    if (!Number.isFinite(duration) || duration > maxDuration) throw new Error('Choose an audio file up to 10 minutes.');
    const decoder = new OfflineAudioContext(1, 1, 44_100);
    const buffer = await decoder.decodeAudioData(await file.arrayBuffer());
    if (request !== revision) return;
    if (!buffer.length || buffer.duration > maxDuration + .05) throw new Error('Choose an audio file up to 10 minutes.');
    if (buffer.numberOfChannels > 2) throw new Error('Choose a mono or stereo file.');
    source = { file, buffer };
    player.src = sourceUrl;
    start.value = '0';
    start.max = end.max = end.value = String(buffer.duration);
    settings.disabled = false;
    original.hidden = false;
    status.textContent = 'Audio duration · ' + buffer.duration.toFixed(2) + ' seconds.';
  } catch (error) {
    if (request !== revision) return;
    clearSource();
    status.textContent = error instanceof DOMException ? 'This browser could not decode the audio file.' : error.message;
  }
});

settings.addEventListener('input', () => {
  clearResult();
  status.textContent = 'Select Trim audio to preview the new range.';
});
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!source) return;
  clearResult();
  const { file, buffer } = source;
  const first = Math.round(start.valueAsNumber * buffer.sampleRate);
  const last = Math.round(end.valueAsNumber * buffer.sampleRate);
  if (!Number.isInteger(first) || !Number.isInteger(last) || first < 0 || last <= first || last > buffer.length) {
    status.textContent = 'Set an end time after the start and within the audio duration.';
    return;
  }
  try {
    resultUrl = URL.createObjectURL(encodeTrimmedWave(buffer, first, last));
    player.pause();
    preview.src = download.href = resultUrl;
    download.download = fileStem(file.name) + '-trimmed.wav';
    trimmed.hidden = false;
    status.textContent = 'Your ' + ((last - first) / buffer.sampleRate).toFixed(2) + '-second WAV is ready.';
  } catch {
    status.textContent = 'This browser could not export the selection. Try a shorter range.';
  }
});

window.addEventListener('pagehide', event => {
  if (!event.persisted) clearSource();
});
