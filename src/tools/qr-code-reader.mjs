import { mountFileWorkflow } from '../app/file-workflow.mjs';
import { openImage } from '../lib/image-files.mjs';

async function readQrImage([file], _values, progress) {
  const image = await openImage(file);
  const canvas = document.createElement('canvas');
  const worker = new Worker(new URL('../lib/qr-scan-worker.mjs', import.meta.url), { type: 'module' });
  try {
    const attempts = Math.max(image.naturalWidth, image.naturalHeight) > 1600 ? [1600, 2800] : [1600];
    for (const limit of attempts) {
      progress('Scanning for a QR code…');
      const scale = Math.min(1, limit / Math.max(image.naturalWidth, image.naturalHeight));
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext('2d', { willReadFrequently: true });
      context.fillStyle = '#fff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
      const result = await new Promise((resolve, reject) => {
        worker.onmessage = event => resolve(event.data);
        worker.onerror = () => reject(new Error('The QR scanner could not read this image.'));
        worker.postMessage({ pixels: data, width: canvas.width, height: canvas.height }, [data.buffer]);
      });
      if (result !== null) return { downloads: [], text: result, message: result ? 'QR code decoded.' : 'This QR code has an empty payload.' };
    }
    return { downloads: [], message: 'No QR code found. Try a sharper image cropped around a single code.' };
  } finally {
    worker.terminate();
    canvas.width = canvas.height = 0;
  }
}

mountFileWorkflow(readQrImage, { maxBytes: 20_000_000 });
