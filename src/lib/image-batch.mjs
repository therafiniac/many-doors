import { fileStem } from '../app/file-workflow.mjs';
import { encodeImage, imageExtensions, openImage } from './image-files.mjs';

export async function reencodeImages(files, values, progress) {
  const type = values.get('format');
  const maxSide = Number(values.get('max-side') ?? Infinity);
  const quality = Number(values.get('quality') ?? 92) / 100;
  const watermark = values.get('watermark')?.trim();
  if (values.has('watermark') && !watermark) throw new Error('Enter the watermark text.');
  const canvas = document.createElement('canvas');
  const downloads = [];
  let totalBytes = 0;
  try {
    for (const [index, file] of files.entries()) {
      progress('Preparing image ' + (index + 1) + ' of ' + files.length + '…');
      const source = await openImage(file);
      const scale = Math.min(1, maxSide / Math.max(source.naturalWidth, source.naturalHeight));
      canvas.width = Math.max(1, Math.round(source.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(source.naturalHeight * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('This browser could not prepare the image. Try a smaller file.');
      if (type === 'image/jpeg') {
        context.fillStyle = '#fff';
        context.fillRect(0, 0, canvas.width, canvas.height);
      }
      context.imageSmoothingQuality = 'high';
      context.drawImage(source, 0, 0, canvas.width, canvas.height);
      if (watermark) drawWatermark(context, canvas, watermark, values);
      const blob = await encodeImage(canvas, type, quality);
      totalBytes += blob.size;
      if (totalBytes > 150_000_000) throw new Error('These downloads exceed 150 MB. Try fewer files or a smaller size.');
      const prefix = files.length > 1 ? (index + 1) + '-' : '';
      const suffix = watermark ? '-watermarked' : Number.isFinite(maxSide) ? '-converted' : '-clean';
      downloads.push({ name: prefix + fileStem(file.name) + suffix + '.' + imageExtensions[type], blob });
    }
  } finally {
    canvas.width = canvas.height = 0;
  }
  return { downloads, message: downloads.length === 1 ? 'Your image is ready.' : downloads.length + ' images are ready.' };
}

function drawWatermark(context, { width, height }, text, values) {
  const centered = values.get('position') === 'center';
  const size = Math.max(1, Math.min(width, height) * (centered ? .12 : .06));
  const inset = Math.min(width, height) * .04;
  context.font = '700 ' + size + 'px system-ui, sans-serif';
  context.textAlign = centered ? 'center' : 'right';
  context.textBaseline = centered ? 'middle' : 'bottom';
  context.fillStyle = '#fff';
  context.globalAlpha = Number(values.get('opacity')) / 100;
  context.shadowColor = '#111';
  context.shadowBlur = Math.max(1, size / 8);
  context.fillText(text, centered ? width / 2 : width - inset, centered ? height / 2 : height - inset, width - 2 * inset);
}
