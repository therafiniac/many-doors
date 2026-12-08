import {
  degrees, EncryptedPDFError, PDFDocument, PDFName, popGraphicsState,
  PDFSignature, pushGraphicsState, rgb, setTextRenderingMode, StandardFonts, TextRenderingMode,
} from 'pdf-lib';
import { fileSize, fileStem } from '../app/file-workflow.mjs';
import { encodeImage, imageExtensions, openImage } from './image-files.mjs';
import { flattenPdfForm, parsePdfRanges } from './pdf-pages.mjs';

async function readPdf(file, { flatten = true } = {}) {
  let source;
  try {
    source = await PDFDocument.load(await file.arrayBuffer());
  } catch (error) {
    if (error instanceof EncryptedPDFError) throw new Error('Open an unlocked copy of ' + file.name + '.');
    throw new Error('Could not open ' + file.name + ' as a PDF.');
  }
  if (!flatten) return source;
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

export async function readPdfForm(file) {
  const pdf = await readPdf(file, { flatten: false });
  checkPageCount(pdf.getPageCount());
  if (pdf.catalog.AcroForm()?.has(PDFName.of('XFA'))) {
    throw new Error('This tool accepts interactive AcroForms. This document uses XFA.');
  }
  const form = pdf.getForm();
  if (form.getFields().some(field => field instanceof PDFSignature && field.acroField.V())) {
    throw new Error('This PDF contains a digital signature. Use an unsigned copy to fill the form.');
  }
  return { pdf, form };
}

function pdfDownload(name, bytes) {
  return { name, blob: new Blob([bytes], { type: 'application/pdf' }) };
}

export async function rotatePdf([file], values) {
  const pdf = await readPdf(file, { flatten: false });
  const count = pdf.getPageCount();
  checkPageCount(count);
  const indices = parsePdfRanges(values.get('ranges'), count).flat();
  const rotation = Number(values.get('rotation'));
  for (const index of indices) {
    const page = pdf.getPage(index);
    const angle = page.getRotation().angle;
    page.setRotation(degrees(((angle + rotation) % 360 + 360) % 360));
  }
  return {
    downloads: [pdfDownload(fileStem(file.name) + '-rotated.pdf', await pdf.save({ updateFieldAppearances: false }))],
    message: 'Rotated ' + indices.length + (indices.length === 1 ? ' page.' : ' pages.'),
  };
}

export async function numberPdf([file], values) {
  const pdf = await readPdf(file, { flatten: false });
  const count = pdf.getPageCount();
  checkPageCount(count);
  const start = Number(values.get('start'));
  if (!Number.isInteger(start) || start < 1 || start > 9999) throw new Error('Enter a starting number from 1 to 9,999.');
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  for (const [index, page] of pdf.getPages().entries()) {
    const { width, height, position } = uprightPage(page, index);
    if (width < 24 || height < 24) throw new Error('Page ' + (index + 1) + ' is too small for a page number.');
    const text = String(start + index);
    const size = Math.min(12, (width - 12) / font.widthOfTextAtSize(text, 1), height / 4);
    const left = (width - font.widthOfTextAtSize(text, size)) / 2;
    const margin = Math.min(18, height / 4);
    const bottom = values.get('position') === 'top' ? height - margin - size : margin;
    page.drawText(text, { ...position(left, bottom), size, font });
  }
  return {
    downloads: [pdfDownload(fileStem(file.name) + '-numbered.pdf', await pdf.save({ updateFieldAppearances: false }))],
    message: 'Added numbers to ' + count + (count === 1 ? ' page.' : ' pages.'),
  };
}

function uprightPage(page, index) {
  const box = page.getCropBox();
  const angle = ((page.getRotation().angle % 360) + 360) % 360;
  if (![0, 90, 180, 270].includes(angle)) throw new Error('Page ' + (index + 1) + ' has an unsupported rotation.');
  const sideways = angle === 90 || angle === 270;
  return {
    width: sideways ? box.height : box.width,
    height: sideways ? box.width : box.height,
    position(left, bottom, rotation = 0) {
      const [x, y] = {
        0: [left, bottom], 90: [box.width - bottom, left],
        180: [box.width - left, box.height - bottom], 270: [bottom, box.height - left],
      }[angle];
      return { x: box.x + x, y: box.y + y, rotate: degrees(angle + rotation) };
    },
  };
}

export async function watermarkPdf([file], values) {
  const text = values.get('watermark').trim();
  if (!text) throw new Error('Enter the watermark text.');
  const pdf = await readPdf(file, { flatten: false });
  const count = pdf.getPageCount();
  checkPageCount(count);
  const indices = parsePdfRanges(values.get('ranges'), count).flat();
  const font = await pdf.embedFont(StandardFonts.HelveticaBold);
  try {
    font.encodeText(text);
  } catch {
    throw new Error('The standard PDF font cannot display some characters in this watermark.');
  }
  const opacity = Number(values.get('opacity')) / 100;
  const shade = values.get('color') === 'light' ? 1 : .2;
  for (const index of indices) {
    const page = pdf.getPage(index);
    const { width, height, position } = uprightPage(page, index);
    const angle = Math.atan2(height, width);
    const size = Math.min(Math.min(width, height) * .16, Math.hypot(width, height) * .72 / font.widthOfTextAtSize(text, 1));
    const halfLength = font.widthOfTextAtSize(text, size) / 2;
    const left = width / 2 - halfLength * Math.cos(angle) + size * .25 * Math.sin(angle);
    const bottom = height / 2 - halfLength * Math.sin(angle) - size * .25 * Math.cos(angle);
    page.drawText(text, {
      ...position(left, bottom, angle * 180 / Math.PI), size, font, opacity, color: rgb(shade, shade, shade),
    });
  }
  return {
    downloads: [pdfDownload(fileStem(file.name) + '-watermarked.pdf', await pdf.save({ updateFieldAppearances: false }))],
    message: 'Added a watermark to ' + indices.length + (indices.length === 1 ? ' page.' : ' pages.'),
  };
}

export async function addSearchableText(file, scans) {
  const pdf = await readPdf(file, { flatten: false });
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  let stamped = 0;
  for (const scan of scans) {
    if (!scan.words.length) continue;
    const page = pdf.getPage(scan.index);
    const { width, height, position } = uprightPage(page, scan.index);
    const scaleX = width / scan.width;
    const scaleY = height / scan.height;
    let placed = 0;
    page.pushOperators(pushGraphicsState(), setTextRenderingMode(TextRenderingMode.Invisible));
    for (const { text, bbox } of scan.words) {
      if (!text) continue;
      const boxHeight = (bbox.y1 - bbox.y0) * scaleY;
      let unitWidth;
      try {
        unitWidth = font.widthOfTextAtSize(text, 1);
      } catch {
        continue;
      }
      const size = Math.min(boxHeight / font.heightAtSize(1), (bbox.x1 - bbox.x0) * scaleX / unitWidth);
      if (!Number.isFinite(size) || size <= 0) continue;
      page.drawText(text, {
        ...position(bbox.x0 * scaleX, height - bbox.y1 * scaleY + boxHeight * .15), font, size,
      });
      placed++;
    }
    page.pushOperators(popGraphicsState());
    if (placed) stamped++;
  }
  return {
    stamped,
    download: stamped ? pdfDownload(fileStem(file.name) + '-searchable.pdf', await pdf.save({ updateFieldAppearances: false })) : null,
  };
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

export async function withPdfRenderer(file, process) {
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

export function extractPdfText([file], values, progress) {
  return withPdfRenderer(file, async pdf => {
    const indices = parsePdfRanges(values.get('ranges'), pdf.numPages).flat();
    const pages = [];
    let letters = 0;
    let pagesWithText = 0;
    for (const index of indices) {
      progress('Reading page ' + (index + 1) + '…');
      const page = await pdf.getPage(index + 1);
      let text;
      try {
        const { items } = await page.getTextContent();
        text = items.map(item => 'str' in item ? item.str + (item.hasEOL ? '\n' : '') : '').join('').trim();
      } finally {
        page.cleanup();
      }
      letters += text.length;
      if (letters > 1_000_000) throw new Error('The selection has over 1 million characters. Try fewer pages.');
      if (text) pagesWithText++;
      pages.push('Page ' + (index + 1) + '\n\n' + (text || '[No selectable text]'));
    }
    if (!pagesWithText) return { downloads: [], message: 'No selectable text found. Try OCR PDF to Text for scanned pages.' };
    const text = pages.join('\n\n') + '\n';
    return {
      downloads: [{ name: fileStem(file.name) + '-text.txt', blob: new Blob([text], { type: 'text/plain;charset=utf-8' }) }],
      message: 'Extracted text from ' + pagesWithText + ' of ' + indices.length + ' selected pages.',
    };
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
