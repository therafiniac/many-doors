import { $, numberValue, putRows } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';
import { bindFileHandoff } from '../app/file-handoff.mjs';

const imageSettings = $('#image-settings');
const imageWidth = $('#image-width');
const imageHeight = $('#image-height');
const imageLock = $('#image-lock');
const imageDownload = $('#image-download');
const imageWatermark = $('#image-watermark');
const acceptedImages = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };
const maxImageDimension = 4096;
let imageSource;
let imageRequest = 0;
let resizeVersion = 0;
let resizeTimer;
let downloadUrl;
let originalUrl;
let handoffImage;

bindFileHandoff(imageWatermark, {
  href: '../watermark-image/index.html', label: 'Watermark Images',
  getFile: () => handoffImage, status: $('#image-status'),
});

function clearImagePreview() {
  if (downloadUrl) URL.revokeObjectURL(downloadUrl);
  downloadUrl = undefined;
  handoffImage = undefined;
  imageWatermark.hidden = true;
  imageDownload.hidden = true;
  imageDownload.removeAttribute('href');
  $('#image-preview').hidden = true;
  $('#image-result').removeAttribute('src');
  $('#image-details').replaceChildren();
  reportChallenge(null);
}
function clearImageSource() {
  imageSource = undefined;
  imageSettings.disabled = true;
  resizeVersion++;
  clearTimeout(resizeTimer);
  clearImagePreview();
  if (originalUrl) URL.revokeObjectURL(originalUrl);
  originalUrl = undefined;
  $('#image-original').removeAttribute('src');
  $('#image-original-preview').hidden = true;
}

function setImageSource(content, width, height, name, size, sourceUrl) {
  imageSource = { content, width, height, name, size };
  originalUrl = sourceUrl;
  $('#image-original').src = originalUrl;
  $('#image-original-preview').hidden = false;
  imageSettings.disabled = false;
  const factor = Math.min(1, maxImageDimension / Math.max(width, height));
  imageWidth.value = String(Math.max(1, Math.round(width * factor)));
  imageHeight.value = String(Math.max(1, Math.round(height * factor)));
  imageLock.checked = true;
  scheduleImageResize();
}
function scheduleImageResize(changed = '') {
  const version = ++resizeVersion;
  clearTimeout(resizeTimer);
  clearImagePreview();
  if (!imageSource) return;
  const ratio = imageSource.width / imageSource.height;
  if (imageLock.checked && changed === 'image-height' && Number.isFinite(numberValue(imageHeight))) {
    imageWidth.value = String(Math.max(1, Math.round(Number(imageHeight.value) * ratio)));
  } else if (imageLock.checked && ['image-width', 'image-lock'].includes(changed) && Number.isFinite(numberValue(imageWidth))) {
    imageHeight.value = String(Math.max(1, Math.round(Number(imageWidth.value) / ratio)));
  }
  const width = numberValue(imageWidth);
  const height = numberValue(imageHeight);
  const type = $('#image-format').value;
  const quality = Number($('#image-quality').value);
  $('#image-quality-text').value = quality + '%';
  $('#image-quality').disabled = type === 'image/png';
  if (![width, height].every(Number.isFinite)) {
    $('#image-status').textContent = 'Enter dimensions between 1 and 4,096 pixels. Try a smaller size if the aspect ratio makes one side too large.';
    return;
  }
  $('#image-status').textContent = 'Preparing preview…';
  resizeTimer = setTimeout(() => resizeImage(version, width, height, type, quality), 120);
}
const formatSize = bytes => (bytes / 1024).toFixed(1) + ' KiB';
function sizeChange(source, output) {
  const percent = (100 * Math.abs(output - source) / source).toFixed(1);
  if (percent === '0.0') return 'About the same';
  return percent + '% ' + (output < source ? 'smaller' : 'larger');
}

function resizeImage(version, width, height, type, quality) {
  const source = imageSource;
  if (version !== resizeVersion || !source) return;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  try {
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas unavailable');
    if (type === 'image/jpeg') {
      context.fillStyle = '#fff';
      context.fillRect(0, 0, width, height);
    }
    context.imageSmoothingQuality = 'high';
    context.drawImage(source.content, 0, 0, width, height);
    canvas.toBlob(blob => {
      if (version !== resizeVersion) return;
      if (!blob || blob.type !== type) {
        $('#image-status').textContent = 'This browser could not encode that format. Try PNG or JPEG.';
        return;
      }
      downloadUrl = URL.createObjectURL(blob);
      $('#image-result').src = downloadUrl;
      $('#image-preview').hidden = false;
      imageDownload.href = downloadUrl;
      imageDownload.download = source.name + '-' + width + 'x' + height + '.' + acceptedImages[type];
      imageDownload.hidden = false;
      if (blob.size <= 20_000_000) {
        handoffImage = { name: imageDownload.download, blob };
        imageWatermark.hidden = false;
      }
      putRows($('#image-details'), [['Original', source.width + ' × ' + source.height + ' px'],
        ['Output', width + ' × ' + height + ' px'],
        ['Original file size', formatSize(source.size)], ['Output file size', formatSize(blob.size)],
        ['File size change', sizeChange(source.size, blob.size)]]);
      $('#image-status').textContent = 'Ready to download.';
      reportChallenge({ width, height, type, locked: imageLock.checked });
    }, type, quality / 100);
  } catch {
    $('#image-status').textContent = 'The image could not be resized. Try a smaller output or a different file.';
  }
}
function loadImageFile(file) {
  const token = ++imageRequest;
  clearImageSource();
  if (!acceptedImages[file.type] || file.size > 20_000_000) {
    $('#image-status').textContent = 'Choose a PNG, JPEG, or WebP image up to 20 MB.';
    return;
  }
  $('#image-status').textContent = 'Opening image…';
  const sourceUrl = URL.createObjectURL(file);
  const display = new Image();
  display.onload = () => {
    if (token !== imageRequest) {
      URL.revokeObjectURL(sourceUrl);
      return;
    }
    const width = display.naturalWidth;
    const height = display.naturalHeight;
    if (!width || !height || width * height > 36_000_000) {
      URL.revokeObjectURL(sourceUrl);
      $('#image-status').textContent = 'Choose an image with at most 36 million pixels.';
      return;
    }
    setImageSource(display, width, height, file.name.replace(/\.[^.]*$/, '').slice(0, 75) || 'resized', file.size, sourceUrl);
  };
  display.onerror = () => {
    URL.revokeObjectURL(sourceUrl);
    if (token === imageRequest) $('#image-status').textContent = 'The image could not be opened.';
  };
  display.src = sourceUrl;
}
$('#image-file').addEventListener('change', event => {
  const file = event.target.files[0];
  if (file) loadImageFile(file);
});
$('#image-sample').addEventListener('click', () => {
  const token = ++imageRequest;
  clearImageSource();
  $('#image-file').value = '';
  $('#image-status').textContent = 'Preparing sample…';
  const sample = document.createElement('canvas');
  sample.width = 640;
  sample.height = 400;
  const context = sample.getContext('2d');
  if (!context) { $('#image-status').textContent = 'Image processing is unavailable in this browser.'; return; }
  const gradient = context.createLinearGradient(0, 0, 640, 400);
  gradient.addColorStop(0, '#19162d');
  gradient.addColorStop(1, '#896dc1');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 640, 400);
  context.fillStyle = '#edf89b';
  context.fillRect(232, 86, 151, 232);
  context.fillStyle = '#272640';
  context.beginPath();
  context.arc(354, 204, 7, 0, 2 * Math.PI);
  context.fill();
  sample.toBlob(blob => {
    if (token !== imageRequest) return;
    if (!blob) {
      $('#image-status').textContent = 'The sample could not be opened.';
      return;
    }
    setImageSource(sample, 640, 400, 'many-doors-sample', blob.size, URL.createObjectURL(blob));
  }, 'image/png');
});
$('#image-compress').addEventListener('click', () => {
  $('#image-format').value = 'image/webp';
  $('#image-quality').value = '75';
  scheduleImageResize();
});
$('#image-form').addEventListener('input', event => scheduleImageResize(event.target.id));
$('#image-form').addEventListener('submit', event => event.preventDefault());
window.addEventListener('pagehide', event => {
  if (event.persisted) return;
  if (originalUrl) URL.revokeObjectURL(originalUrl);
  if (downloadUrl) URL.revokeObjectURL(downloadUrl);
});
