import { $ } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';
import { copyBrowserText } from '../app/browser-output.mjs';

function utf8ToBase64(text) {
  const bytes = new TextEncoder().encode(text);
  const chunks = [];
  for (let from = 0; from < bytes.length; from += 8192) chunks.push(String.fromCharCode(...bytes.subarray(from, from + 8192)));
  return btoa(chunks.join(''));
}
function base64ToUtf8(text, urlSafe) {
  const compact = text.replace(/[\t\n\r ]/g, '');
  const pattern = urlSafe ? /^[\w-]*={0,2}$/ : /^[A-Za-z0-9+/]*={0,2}$/;
  if (!pattern.test(compact) || compact.length % 4 === 1 || (compact.includes('=') && compact.length % 4 !== 0)) throw new Error('Invalid Base64 text.');
  const standard = urlSafe ? compact.replaceAll('-', '+').replaceAll('_', '/') : compact;
  return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(standard), char => char.charCodeAt(0)));
}
const encodingResult = $('#encoding-result');
const encodingStatus = $('#encoding-status');
const encodingForm = $('#encoding-form');
let encodedResult = '';
function convertEncoding() {
  const format = $('#encoding-format').value;
  const mode = $('#encoding-mode').value;
  const text = $('#encoding-input').value;
  try {
    if (format === 'url') encodedResult = mode === 'encode' ? encodeURIComponent(text) : decodeURIComponent(text);
    else if (mode === 'decode') encodedResult = base64ToUtf8(text, format === 'base64url');
    else {
      encodedResult = utf8ToBase64(text);
      if (format === 'base64url') encodedResult = encodedResult.replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
    }
    encodingResult.value = encodedResult;
    encodingStatus.textContent = text ? 'Conversion ready.' : 'Enter text to convert.';
    reportChallenge(text ? { format, mode, text, output: encodedResult } : null);
  } catch {
    encodingResult.value = '';
    encodedResult = '';
    encodingStatus.textContent = 'That input cannot be decoded in the selected format as UTF-8 text.';
    reportChallenge(null);
  }
  $('#encoding-copy').disabled = !encodedResult;
  $('#encoding-reverse').disabled = !encodedResult || encodedResult.length > $('#encoding-input').maxLength;
}
encodingForm.addEventListener('submit', event => { event.preventDefault(); convertEncoding(); });
encodingForm.addEventListener('input', () => {
  encodingResult.value = '';
  encodedResult = '';
  $('#encoding-copy').disabled = true;
  $('#encoding-reverse').disabled = true;
  encodingStatus.textContent = 'Select Convert text to apply your changes.';
  reportChallenge(null);
});
$('#encoding-copy').addEventListener('click', async () => {
  if (!encodedResult) return;
  const copied = await copyBrowserText(encodedResult, encodingResult);
  encodingStatus.textContent = copied ? 'Copied.' : 'Result selected. Use your device’s Copy command.';
});
$('#encoding-reverse').addEventListener('click', () => {
  const mode = $('#encoding-mode');
  $('#encoding-input').value = encodedResult;
  mode.value = mode.value === 'encode' ? 'decode' : 'encode';
  convertEncoding();
});
convertEncoding();
