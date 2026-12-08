import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf.min.mjs';
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';

GlobalWorkerOptions.workerSrc = workerUrl;

const resources = import.meta.glob('/node_modules/pdfjs-dist/{cmaps,standard_fonts,wasm}/*', {
  eager: true,
  import: 'default',
  query: '?url&no-inline',
});
const resourceDirs = { cMapUrl: 'cmaps', standardFontDataUrl: 'standard_fonts', wasmUrl: 'wasm' };

class PdfResources {
  async fetch({ kind, filename }) {
    const url = resources['/node_modules/pdfjs-dist/' + resourceDirs[kind] + '/' + filename];
    if (!url) throw new Error('PDF rendering resource unavailable.');
    const response = await fetch(url);
    if (!response.ok) throw new Error('PDF rendering resource could not be loaded.');
    return new Uint8Array(await response.arrayBuffer());
  }
}

export function loadPdfThumbnails(bytes, { stopAtErrors = false } = {}) {
  return getDocument({
    data: bytes,
    isEvalSupported: false,
    useWorkerFetch: false,
    BinaryDataFactory: PdfResources,
    wasmUrl: 'wasm/',
    stopAtErrors,
  });
}

export function renderPdfThumbnail(pdf, pageNumber, canvas) {
  return renderPdfPage(pdf, pageNumber, canvas, 1, 240);
}

export async function renderPdfPage(pdf, pageNumber, canvas, requestedScale, maxSide) {
  const page = await pdf.getPage(pageNumber);
  try {
    const { width, height } = page.getViewport({ scale: 1 });
    const scale = Math.min(requestedScale, maxSide / Math.max(width, height));
    const viewport = page.getViewport({ scale });
    canvas.width = Math.max(1, Math.ceil(viewport.width - 1e-8));
    canvas.height = Math.max(1, Math.ceil(viewport.height - 1e-8));
    await page.render({ canvas, viewport }).promise;
    return { width, height };
  } finally {
    page.cleanup();
  }
}
