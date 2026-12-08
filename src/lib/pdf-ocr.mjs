import Tesseract from 'tesseract.js/dist/tesseract.esm.min.js';
import workerPath from 'tesseract.js/dist/worker.min.js?url&no-inline';
import corePath from 'tesseract.js-core/tesseract-core-lstm.wasm.js?url&no-inline';
import { fileStem } from '../app/file-workflow.mjs';
import { addSearchableText, withPdfRenderer } from './pdf-file-tools.mjs';
import { parsePdfRanges } from './pdf-pages.mjs';

function startOcrWorker() {
  const langPath = new URL(import.meta.env.BASE_URL.replace(/\/$/, '') + '/ocr-data', location.origin).href;
  return new Promise((resolve, reject) => {
    Tesseract.createWorker('eng', Tesseract.OEM.LSTM_ONLY, {
      workerPath, corePath, langPath, workerBlobURL: false, cacheMethod: 'none',
      errorHandler: () => reject(new Error('Could not start the OCR engine. Try again.')),
    }).then(resolve, reject);
  });
}

async function hasSelectableText(pdf, index) {
  const page = await pdf.getPage(index + 1);
  try {
    const { items } = await page.getTextContent();
    return items.some(item => 'str' in item && item.str.trim());
  } finally {
    page.cleanup();
  }
}

function scanPdf(file, ranges, progress, { searchable = false } = {}) {
  return withPdfRenderer(file, async (pdf, render) => {
    const selected = parsePdfRanges(ranges, pdf.numPages).flat();
    if (selected.length > 10) throw new Error('Select up to 10 pages at a time, such as 1–10.');
    const indices = [];
    for (const index of selected) {
      if (!searchable || !(await hasSelectableText(pdf, index))) indices.push(index);
    }
    const existing = selected.length - indices.length;
    const pages = [];
    if (!indices.length) return { pages, existing };

    progress('Loading the English OCR engine…');
    const canvas = document.createElement('canvas');
    let worker;
    try {
      worker = await startOcrWorker();
      for (const index of indices) {
        progress('Reading page ' + (index + 1) + ' · ' + (pages.length + 1) + ' of ' + indices.length + '…');
        await render(pdf, index + 1, canvas, 200 / 72, 3600);
        const { data } = await worker.recognize(canvas, {}, { text: true, blocks: searchable });
        const words = searchable ? (data.blocks ?? []).flatMap(block =>
          block.paragraphs.flatMap(paragraph => paragraph.lines.flatMap(line => line.words))
        ).map(({ text, bbox }) => ({ text: text.trim(), bbox })) : [];
        pages.push({ index, text: data.text.trim(), words, width: canvas.width, height: canvas.height });
      }
    } finally {
      canvas.width = canvas.height = 0;
      await worker?.terminate();
    }
    return { pages, existing };
  });
}

export async function ocrPdf([file], values, progress) {
  const { pages } = await scanPdf(file, values.get('ranges'), progress);
  const withText = pages.filter(page => page.text).length;
  const text = pages.map(({ index, text }) => 'Page ' + (index + 1) + '\n\n' + (text || '[No text detected]'));
  return {
    downloads: withText ? [{
      name: fileStem(file.name) + '-ocr.txt',
      blob: new Blob([text.join('\n\n') + '\n'], { type: 'text/plain;charset=utf-8' }),
    }] : [],
    message: withText ? 'Found text on ' + withText + ' of ' + pages.length + ' pages.'
      : 'No English text was detected. Try a clearer scan.',
  };
}

export async function searchablePdf([file], values, progress) {
  const { pages, existing } = await scanPdf(file, values.get('ranges'), progress, { searchable: true });
  if (!pages.length) return { downloads: [], message: 'The selected pages already contain selectable text.' };
  if (pages.some(page => page.words.length)) {
    progress('Adding the searchable text layer…');
    const { download, stamped } = await addSearchableText(file, pages);
    if (stamped) {
      const skipped = existing ? ' Kept existing text on ' + existing + (existing === 1 ? ' page.' : ' pages.') : '';
      return { downloads: [download], message: 'Added searchable English text to ' + stamped + ' of ' + pages.length + ' scanned pages.' + skipped };
    }
  }
  return { downloads: [], message: 'No English text was detected on the scanned pages. Try a clearer scan.' };
}
