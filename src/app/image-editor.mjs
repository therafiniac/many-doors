import { $, putRows } from './playground-ui.mjs';
import { fileSize, fileStem } from './file-workflow.mjs';
import { encodeImage, imageExtensions, openImage } from '../lib/image-files.mjs';

export function mountImageEditor(mode) {
  const form = $('#image-edit-form');
  const input = $('#edit-source');
  const settings = $('#edit-settings');
  const status = $('#edit-status');
  const sourceFrame = $('#edit-original');
  const resultFrame = $('#edit-preview');
  const resultImage = $('#edit-result');
  const download = $('#edit-download');
  const details = $('#edit-details');
  const submit = $('button[type="submit"]', form);
  const format = $('[name="format"]', settings);
  const quality = $('[name="quality"]', settings);
  const region = mode === 'crop' || mode === 'blur' ? mountRegion($('#crop-area')) : null;
  let source;
  let outputUrl;
  let revision = 0;

  function clearOutput() {
    if (outputUrl) URL.revokeObjectURL(outputUrl);
    outputUrl = undefined;
    resultImage.removeAttribute('src');
    download.removeAttribute('href');
    download.hidden = resultFrame.hidden = true;
    details.replaceChildren();
  }

  input.addEventListener('change', async () => {
    const token = ++revision;
    clearOutput();
    source = undefined;
    settings.disabled = sourceFrame.hidden = true;
    const [file] = input.files;
    if (!file) {
      status.textContent = 'Choose an image to begin.';
      return;
    }
    status.textContent = 'Opening image…';
    try {
      const image = await openImage(file);
      if (token !== revision) return;
      image.alt = 'Original image';
      image.draggable = false;
      source = { file, image };
      if (quality) {
        format.value = file.type === 'image/png' ? 'image/webp' : 'image/png';
        quality.disabled = format.value === 'image/png';
      }
      if (region) region.open(image);
      else sourceFrame.replaceChildren(image);
      sourceFrame.hidden = settings.disabled = submit.disabled = false;
      status.textContent = image.naturalWidth + ' × ' + image.naturalHeight + ' px · ' + fileSize(file.size);
    } catch (error) {
      if (token === revision) status.textContent = error.message;
    }
  });

  settings.addEventListener('input', () => {
    if (quality) quality.disabled = format.value === 'image/png';
    revision++;
    clearOutput();
    submit.disabled = false;
    status.textContent = 'Settings updated.';
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!source || submit.disabled) return;
    clearOutput();
    const token = ++revision;
    const { file, image } = source;
    const selection = region?.selection() ?? [0, 0, image.naturalWidth, image.naturalHeight];
    if (selection.some(value => !Number.isInteger(value))) {
      status.textContent = 'Enter a rectangle within the image.';
      return;
    }
    const [left, top, width, height] = selection;
    const values = new FormData(form);
    const angle = Number(values.get('angle'));
    const swap = angle === 90 || angle === 270;
    const type = values.get('format');
    const canvas = document.createElement('canvas');
    canvas.width = mode === 'blur' ? image.naturalWidth : swap ? height : width;
    canvas.height = mode === 'blur' ? image.naturalHeight : swap ? width : height;
    submit.disabled = true;
    status.textContent = 'Preparing image…';
    try {
      const context = canvas.getContext('2d');
      if (!context) throw new Error('This image is too large for the browser canvas. Try a smaller image or crop.');
      if (type === 'image/jpeg') {
        context.fillStyle = '#fff';
        context.fillRect(0, 0, canvas.width, canvas.height);
      }
      if (mode === 'blur') {
        context.drawImage(image, 0, 0);
        blurRegion(context, image, selection, Number(values.get('blur')), type === 'image/jpeg');
      } else {
        context.translate(canvas.width / 2, canvas.height / 2);
        context.scale(values.has('flip-x') ? -1 : 1, values.has('flip-y') ? -1 : 1);
        context.rotate(angle * Math.PI / 180);
        context.drawImage(image, left, top, width, height, -width / 2, -height / 2, width, height);
      }
      const blob = await encodeImage(canvas, type, Number(values.get('quality') ?? 90) / 100);
      if (token !== revision) return;
      outputUrl = URL.createObjectURL(blob);
      resultImage.src = download.href = outputUrl;
      const suffix = { crop: '-cropped', rotate: '-rotated', convert: '-converted', blur: '-blurred' }[mode];
      download.download = fileStem(file.name) + suffix + '.' + imageExtensions[type];
      resultFrame.hidden = download.hidden = false;
      putRows(details, [
        ['Output', canvas.width + ' × ' + canvas.height + ' px'],
        ['Original file size', fileSize(file.size)],
        ['Output file size', fileSize(blob.size)],
      ]);
      status.textContent = 'Your image is ready.';
    } catch (error) {
      if (token === revision) status.textContent = error.message || 'The image could not be exported.';
    } finally {
      canvas.width = canvas.height = 0;
      if (token === revision) submit.disabled = false;
    }
  });

  window.addEventListener('pagehide', event => { if (!event.persisted) clearOutput(); });
}

function blurRegion(context, image, [left, top, width, height], strength, opaque) {
  // Average nearby pixels by downsampling the selected region, then interpolate smoothly.
  const sample = document.createElement('canvas');
  sample.width = Math.max(1, Math.ceil(width / strength));
  sample.height = Math.max(1, Math.ceil(height / strength));
  const sampling = sample.getContext('2d');
  sampling.imageSmoothingQuality = 'high';
  sampling.drawImage(image, left, top, width, height, 0, 0, sample.width, sample.height);
  context.clearRect(left, top, width, height);
  if (opaque) context.fillRect(left, top, width, height);
  context.imageSmoothingQuality = 'high';
  context.drawImage(sample, left, top, width, height);
  sample.width = sample.height = 0;
}

function mountRegion(area) {
  const rectangle = $('#crop-box');
  const fields = ['left', 'top', 'width', 'height'].map(name => $('#crop-' + name));
  let image;
  let drag;

  function selection() {
    const [left, top, width, height] = fields.map(field => field.valueAsNumber);
    if (fields.some(field => !field.validity.valid)
      || left + width > image.naturalWidth || top + height > image.naturalHeight) return [NaN];
    return [left, top, width, height];
  }

  function preview() {
    const [left, top, width, height] = selection();
    rectangle.hidden = !Number.isFinite(left);
    if (rectangle.hidden) return;
    rectangle.style.left = 100 * left / image.naturalWidth + '%';
    rectangle.style.top = 100 * top / image.naturalHeight + '%';
    rectangle.style.width = 100 * width / image.naturalWidth + '%';
    rectangle.style.height = 100 * height / image.naturalHeight + '%';
  }

  function point(event) {
    const bounds = area.getBoundingClientRect();
    return [
      Math.max(0, Math.min(image.naturalWidth, Math.round((event.clientX - bounds.left) / bounds.width * image.naturalWidth))),
      Math.max(0, Math.min(image.naturalHeight, Math.round((event.clientY - bounds.top) / bounds.height * image.naturalHeight))),
    ];
  }

  function updateDrag(event) {
    const [startX, startY] = drag.start;
    const [endX, endY] = point(event);
    if (startX === endX || startY === endY) return;
    const values = [Math.min(startX, endX), Math.min(startY, endY), Math.abs(startX - endX), Math.abs(startY - endY)];
    fields.forEach((field, index) => { field.value = values[index]; });
    fields[0].dispatchEvent(new Event('input', { bubbles: true }));
  }

  area.addEventListener('pointerdown', event => {
    if (!image || drag || event.button !== 0) return;
    drag = { id: event.pointerId, start: point(event) };
    area.setPointerCapture(event.pointerId);
  });
  area.addEventListener('pointermove', event => {
    if (drag?.id === event.pointerId) updateDrag(event);
  });
  area.addEventListener('pointerup', event => {
    if (drag?.id === event.pointerId) updateDrag(event);
  });
  area.addEventListener('lostpointercapture', () => { drag = undefined; });
  fields.forEach(field => field.addEventListener('input', preview));

  return {
    selection,
    open(source) {
      image = source;
      area.prepend(image);
      area.querySelectorAll('img').forEach(old => { if (old !== image) old.remove(); });
      const { naturalWidth: width, naturalHeight: height } = image;
      const initial = [0, 0, width, height];
      const limits = [width - 1, height - 1, width, height];
      fields.forEach((field, index) => {
        field.max = limits[index];
        field.value = initial[index];
      });
      preview();
    },
  };
}
