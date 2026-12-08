import { encodeImage, openImage } from './image-files.mjs';
import { fileStem } from '../app/file-workflow.mjs';

export async function createContactSheet(files, values, progress) {
  const columns = Math.min(files.length, Number(values.get('columns')));
  const rows = Math.ceil(files.length / columns);
  const imageWidth = 240;
  const imageHeight = 180;
  const gap = 12;
  const caption = values.has('captions') ? 23 : 0;
  const cellHeight = imageHeight + caption;
  const canvas = document.createElement('canvas');
  canvas.width = columns * (imageWidth + gap) + gap;
  canvas.height = rows * (cellHeight + gap) + gap;
  const context = canvas.getContext('2d');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingQuality = 'high';
  context.font = '13px system-ui, sans-serif';
  context.textAlign = 'center';
  try {
    for (const [index, file] of files.entries()) {
      progress('Placing photo ' + (index + 1) + ' of ' + files.length + '…');
      const image = await openImage(file);
      const x = gap + index % columns * (imageWidth + gap);
      const y = gap + Math.floor(index / columns) * (cellHeight + gap);
      context.fillStyle = '#f1f2f5';
      context.fillRect(x, y, imageWidth, imageHeight);
      const scale = Math.min(imageWidth / image.naturalWidth, imageHeight / image.naturalHeight);
      const width = image.naturalWidth * scale;
      const height = image.naturalHeight * scale;
      context.drawImage(image, x + (imageWidth - width) / 2, y + (imageHeight - height) / 2, width, height);
      if (caption) {
        context.fillStyle = '#131826';
        const name = [...file.name];
        context.fillText(name.length > 42 ? name.slice(0, 41).join('') + '…' : file.name,
          x + imageWidth / 2, y + imageHeight + 16, imageWidth);
      }
    }
    return { downloads: [{ name: 'contact-sheet.png', blob: await encodeImage(canvas, 'image/png') }],
      message: 'Your ' + files.length + '-photo contact sheet is ready.' };
  } finally {
    canvas.width = canvas.height = 0;
  }
}

function dominantColors(pixels, total) {
  const bins = new Map();
  for (let index = 0; index < pixels.length; index += 4) {
    const [red, green, blue, alpha] = pixels.subarray(index, index + 4);
    if (alpha < 32) continue;
    const key = (red >> 5) * 64 + (green >> 5) * 8 + (blue >> 5);
    const bin = bins.get(key) ?? { channels: [0, 0, 0], weight: 0 };
    bin.channels[0] += red * alpha;
    bin.channels[1] += green * alpha;
    bin.channels[2] += blue * alpha;
    bin.weight += alpha;
    bins.set(key, bin);
  }
  return [...bins.values()].sort((left, right) => right.weight - left.weight).slice(0, total).map(({ channels, weight }) =>
    '#' + channels.map(value => Math.round(value / weight).toString(16).padStart(2, '0')).join('').toUpperCase());
}

export async function extractImagePalette([file], values) {
  const image = await openImage(file);
  const scale = Math.min(1, 180 / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext('2d', { willReadFrequently: true });
  let colors;
  try {
    context.imageSmoothingQuality = 'high';
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    colors = dominantColors(context.getImageData(0, 0, canvas.width, canvas.height).data, Number(values.get('colors')));
  } finally {
    canvas.width = canvas.height = 0;
  }
  if (!colors.length) return { downloads: [], message: 'This image has no visible colors.' };
  const preview = document.createElement('ul');
  preview.className = 'palette-swatches';
  for (const color of colors) {
    const item = document.createElement('li');
    const swatch = document.createElement('span');
    swatch.style.backgroundColor = color;
    item.append(swatch, color);
    preview.append(item);
  }
  const text = colors.join('\n');
  return {
    preview, text,
    downloads: [{ name: fileStem(file.name) + '-palette.txt', blob: new Blob([text + '\n'], { type: 'text/plain' }) }],
    message: 'Extracted ' + colors.length + (colors.length === 1 ? ' color.' : ' colors.'),
  };
}
