import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf.min.mjs';
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';

GlobalWorkerOptions.workerSrc = workerUrl;

export function loadPdfThumbnails(bytes) {
  return getDocument({ data: bytes, isEvalSupported: false, useWasm: false });
}

export async function renderPdfThumbnail(pdf, pageNumber, canvas) {
  const page = await pdf.getPage(pageNumber);
  try {
    const original = page.getViewport({ scale: 1 });
    const scale = Math.min(1, 240 / Math.max(original.width, original.height));
    const viewport = page.getViewport({ scale });
    canvas.width = Math.max(1, Math.ceil(viewport.width));
    canvas.height = Math.max(1, Math.ceil(viewport.height));
    await page.render({ canvas, viewport }).promise;
  } finally {
    page.cleanup();
  }
}
