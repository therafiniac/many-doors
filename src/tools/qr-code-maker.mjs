import QRCode from 'qrcode';
import { $ } from '../app/playground-ui.mjs';

const form = $('#qr-form');
const kind = $('#qr-kind');
const security = $('#qr-security');
const password = $('#qr-password');
const status = $('#qr-status');
const preview = $('#qr-preview');
const result = $('#qr-result');
const download = $('#qr-download');
const fieldsets = {
  link: $('#qr-link-fields'),
  text: $('#qr-text-fields'),
  wifi: $('#qr-wifi-fields'),
};
const escapeWifi = value => value.replace(/[\\;,":]/g, character => '\\' + character);
let generation = 0;

function clearQr() {
  generation++;
  preview.hidden = true;
  result.removeAttribute('src');
  download.hidden = true;
  download.removeAttribute('href');
  status.textContent = 'Generate a code to preview and download it.';
}

function syncQrFields() {
  for (const [name, fields] of Object.entries(fieldsets)) {
    fields.hidden = fields.disabled = name !== kind.value;
  }
  const openNetwork = security.value === 'nopass';
  $('#qr-password-field').hidden = openNetwork;
  password.disabled = openNetwork;
}

function qrPayload() {
  if (kind.value === 'text') {
    const message = $('#qr-text').value;
    if (!message.trim()) throw new Error('Enter a message.');
    return message;
  }
  if (kind.value === 'link') {
    const input = $('#qr-url').value.trim();
    if (/^https?:\/\//i.test(input) && URL.canParse(input)) return new URL(input).href;
    throw new Error('Enter a website URL that starts with https:// or http://.');
  }
  const network = $('#qr-network').value;
  if (!network.trim()) throw new Error('Enter the Wi-Fi network name.');
  const fields = ['T:' + security.value, 'S:' + escapeWifi(network)];
  if (!password.disabled) {
    if (!password.value) throw new Error('Enter the Wi-Fi password.');
    fields.push('P:' + escapeWifi(password.value));
  }
  if ($('#qr-network-hidden').checked) fields.push('H:true');
  return 'WIFI:' + fields.join(';') + ';;';
}

async function generateQr() {
  clearQr();
  const request = generation;
  let payload;
  try {
    payload = qrPayload();
    if (new TextEncoder().encode(payload).length > 1024) throw new Error('Shorten the content to 1,024 bytes or fewer.');
  } catch (error) {
    status.textContent = error.message;
    return;
  }
  try {
    const png = await QRCode.toDataURL(payload, { margin: 4, scale: 6, errorCorrectionLevel: 'M' });
    if (request !== generation) return;
    result.src = png;
    preview.hidden = false;
    download.href = png;
    download.hidden = false;
    status.textContent = 'QR code ready. Scan the preview or download the PNG.';
  } catch {
    if (request === generation) status.textContent = 'The QR code could not be generated. Try a shorter message or link.';
  }
}

form.addEventListener('input', () => {
  syncQrFields();
  clearQr();
});
form.addEventListener('submit', event => {
  event.preventDefault();
  generateQr();
});
$('#qr-sample').addEventListener('click', () => {
  if (kind.value === 'text') $('#qr-text').value = 'Hello from Many Doors!';
  if (kind.value === 'link') $('#qr-url').value = 'https://example.com/';
  if (kind.value === 'wifi') {
    $('#qr-network').value = 'Example Guest Wi-Fi';
    security.value = 'WPA';
    password.value = 'example-passphrase';
    $('#qr-network-hidden').checked = false;
  }
  syncQrFields();
  generateQr();
});
syncQrFields();
