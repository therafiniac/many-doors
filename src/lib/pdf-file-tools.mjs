import { EncryptedPDFError, PDFDocument, PDFName } from 'pdf-lib';
import { fileSize, fileStem } from '../app/file-workflow.mjs';
import { encodeImage, imageExtensions, openImage } from './image-files.mjs';
import { flattenPdfForm, parsePdfRanges } from './pdf-pages.mjs';

async function readPdf(file) {
  let source;
  try {
    source = await PDFDocument.load(await file.arrayBuffer());
  } catch (error) {
    if (error instanceof EncryptedPDFError) throw new Error('Open an unlocked copy of ' + file.name + '.');
    throw new Error('Could not open ' + file.name + ' as a PDF.');
  }
  const form = source.catalog.AcroForm();
  if (form?.has(PDFName.of('XFA'))) throw new Error('Save a flattened copy of ' + file.name + ' from your PDF viewer first.');
  if (form && source.getForm().getFields().length) {
    try {
      flattenPdfForm(source);
    } catch {
      throw new Error('Could not preserve form values in ' + file.name + '. Try a flattened copy.');
    }
  }
  return source;
}

function checkPageCount(count) {
  if (count < 1 || count > 100) throw new Error('Choose PDF files with 1 to 100 pages in total.');
}

function pdfDownload(name, bytes) {
  return { name, blob: new Blob([bytes], { type: 'application/pdf' }) };
}

async function addPages(target, source, indices) {
  for (const page of await target.copyPages(source, indices)) target.addPage(page);
}

export async function mergePdfs(files) {
  const output = await PDFDocument.create();
  for (const file of files) {
    const source = await readPdf(file);
    checkPageCount(output.getPageCount() + source.getPageCount());
    await addPages(output, source, source.getPageIndices());
  }
  return {
    downloads: [pdfDownload('merged.pdf', await output.save())],
    message: 'Your ' + output.getPageCount() + '-page PDF is ready.',
  };
}

export async function splitPdf([file], values) {
  const source = await readPdf(file);
  const count = source.getPageCount();
  checkPageCount(count);
  const ranges = values.get('ranges').trim();
  const groups = ranges ? parsePdfRanges(ranges, count) : source.getPageIndices().map(index => [index]);
  const downloads = [];
  let totalSize = 0;
  for (const group of groups) {
    const output = await PDFDocument.create();
    await addPages(output, source, group);
    const bytes = await output.save();
    totalSize += bytes.length;
    if (totalSize > 150_000_000) throw new Error('These outputs exceed 150 MB combined. Try a smaller set of page ranges.');
    const pages = group.length === 1 ? group[0] + 1 : (group[0] + 1) + '-' + (group.at(-1) + 1);
    downloads.push(pdfDownload(fileStem(file.name) + '-pages-' + pages + '.pdf', bytes));
  }
  return { downloads, message: downloads.length + (downloads.length === 1 ? ' PDF is ready.' : ' PDFs are ready.') };
}

export async function imagesToPdf(files, values) {
  const output = await PDFDocument.create();
  const paper = values.get('paper');
  for (const file of files) {
    const source = await openImage(file);
    const width = source.naturalWidth;
    const height = source.naturalHeight;
    const scale = Math.min(1, 4096 / Math.max(width, height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const pageFit = [Math.max(1, canvas.width * .75), Math.max(1, canvas.height * .75)];
    const context = canvas.getContext('2d');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingQuality = 'high';
    context.drawImage(source, 0, 0, canvas.width, canvas.height);
    const blob = await encodeImage(canvas, 'image/jpeg', .92);
    const image = await output.embedJpg(await blob.arrayBuffer());
    canvas.width = canvas.height = 0;

    const portrait = paper === 'a4' ? [595.28, 841.89] : [612, 792];
    const [pageWidth, pageHeight] = paper === 'fit'
      ? pageFit
      : width > height ? [portrait[1], portrait[0]] : portrait;
    const page = output.addPage([pageWidth, pageHeight]);
    const margin = paper === 'fit' ? 0 : 24;
    const fit = Math.min((pageWidth - margin * 2) / width, (pageHeight - margin * 2) / height);
    page.drawImage(image, {
      x: (pageWidth - width * fit) / 2,
      y: (pageHeight - height * fit) / 2,
      width: width * fit,
      height: height * fit,
    });
  }
  const bytes = await output.save();
  return {
    downloads: [pdfDownload('images.pdf', bytes)],
    message: 'Your ' + files.length + '-page PDF is ready · ' + fileSize(bytes.length) + '.',
  };
}

async function withPdfRenderer(file, process) {
  const { loadPdfThumbnails, renderPdfPage } = await import('./pdf-thumbnails.mjs');
  const task = loadPdfThumbnails(new Uint8Array(await file.arrayBuffer()), { stopAtErrors: true });
  try {
    const pdf = await task.promise;
    checkPageCount(pdf.numPages);
    return await process(pdf, renderPdfPage);
  } catch (error) {
    if (error.name === 'PasswordException') throw new Error('Open an unlocked copy of ' + file.name + '.');
    if (error.name === 'InvalidPDFException') throw new Error('Could not open ' + file.name + ' as a PDF.');
    throw error;
  } finally {
    await task.destroy().catch(() => {});
  }
}

export function pdfToImages([file], values, progress) {
  return withPdfRenderer(file, async (pdf, render) => {
    const indices = parsePdfRanges(values.get('ranges'), pdf.numPages).flat();
    if (indices.length > 30) throw new Error('Select up to 30 pages at a time.');
    const type = values.get('format');
    const downloads = [];
    let totalSize = 0;
    const canvas = document.createElement('canvas');
    try {
      for (const index of indices) {
        progress('Rendering image ' + (downloads.length + 1) + ' of ' + indices.length + '…');
        await render(pdf, index + 1, canvas, Number(values.get('resolution')) / 72, 4096);
        const blob = await encodeImage(canvas, type, .9);
        totalSize += blob.size;
        if (totalSize > 150_000_000) throw new Error('These images exceed 150 MB combined. Try fewer pages or a lower resolution.');
        downloads.push({ name: fileStem(file.name) + '-page-' + (index + 1) + '.' + imageExtensions[type], blob });
      }
    } finally {
      canvas.width = canvas.height = 0;
    }
    return { downloads, message: downloads.length + (downloads.length === 1 ? ' image is ready.' : ' images are ready.') };
  });
}

export function compressPdf([file], values, progress) {
  return withPdfRenderer(file, async (pdf, render) => {
    const output = await PDFDocument.create();
    const level = Number(values.get('resolution'));
    const canvas = document.createElement('canvas');
    let imageBytes = 0;
    try {
      for (let number = 1; number <= pdf.numPages; number++) {
        progress('Compressing page ' + number + ' of ' + pdf.numPages + '…');
        const { width, height } = await render(pdf, number, canvas, level / 72, 4096);
        const blob = await encodeImage(canvas, 'image/jpeg', level === 96 ? .65 : .82);
        imageBytes += blob.size;
        if (imageBytes >= file.size) return noSavings();
        const image = await output.embedJpg(await blob.arrayBuffer());
        output.addPage([width, height]).drawImage(image, { x: 0, y: 0, width, height });
      }
    } finally {
      canvas.width = canvas.height = 0;
    }
    const bytes = await output.save();
    if (bytes.length >= file.size) return noSavings();
    return {
      downloads: [pdfDownload(fileStem(file.name) + '-compressed.pdf', bytes)],
      message: fileSize(file.size) + ' → ' + fileSize(bytes.length) + ' · '
        + Math.floor((1 - bytes.length / file.size) * 100) + '% smaller.',
    };
  });

  function noSavings() {
    return { downloads: [], message: 'Your original is already smaller. Keep it or try stronger compression.' };
  }
}
