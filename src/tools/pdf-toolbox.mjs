import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { $ } from '../app/playground-ui.mjs';
import { downloadBrowserFile } from '../app/browser-output.mjs';

const fileInput = $('#pdf-file');
const pageList = $('#pdf-pages');
const status = $('#pdf-status');
const save = $('#pdf-export');
const reset = $('#pdf-reset');
const maxBytes = 50_000_000;
const maxPages = 100;
let documentState;
let request = 0;
let previewTask;

function syncPages() {
  const selected = documentState.pages.filter(page => page.selected).length;
  for (const [index, page] of documentState.pages.entries()) {
    page.up.disabled = index === 0;
    page.down.disabled = index === documentState.pages.length - 1;
  }
  save.disabled = documentState.exporting || selected === 0;
  status.textContent = documentState.name + ' · ' + selected + ' of ' + documentState.pages.length + ' pages selected';
}

function movePage(page, direction) {
  const pages = documentState.pages;
  const index = pages.indexOf(page);
  const adjacent = pages[index + direction];
  if (!adjacent) return;
  [pages[index], pages[index + direction]] = [adjacent, page];
  if (direction < 0) adjacent.row.before(page.row);
  else adjacent.row.after(page.row);
  syncPages();
  const move = direction < 0 ? page.up : page.down;
  (move.disabled ? page.checkbox : move).focus();
}

function makePage(index) {
  const row = document.createElement('li');
  const preview = document.createElement('div');
  preview.className = 'pdf-thumbnail';
  preview.setAttribute('aria-hidden', 'true');
  const placeholder = document.createElement('span');
  placeholder.textContent = 'Page ' + (index + 1);
  const canvas = document.createElement('canvas');
  canvas.hidden = true;
  preview.append(placeholder, canvas);

  const label = document.createElement('label');
  label.className = 'inline-check';
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = true;
  label.append(checkbox, ' Include page ' + (index + 1));

  const actions = document.createElement('div');
  actions.className = 'lab-actions';
  const up = document.createElement('button');
  const down = document.createElement('button');
  const page = { index, row, checkbox, placeholder, canvas, selected: true, up, down };
  for (const [button, direction, offset] of [[up, 'up', -1], [down, 'down', 1]]) {
    button.type = 'button';
    button.className = 'button button-subtle';
    button.textContent = direction === 'up' ? 'Move up' : 'Move down';
    button.setAttribute('aria-label', 'Move page ' + (index + 1) + ' ' + direction);
    button.addEventListener('click', () => movePage(page, offset));
  }
  checkbox.addEventListener('change', () => {
    page.selected = checkbox.checked;
    syncPages();
  });
  actions.append(up, down);
  row.append(preview, label, actions);
  return page;
}

async function showThumbnails(bytes, pages, token) {
  let task;
  try {
    const { loadPdfThumbnails, renderPdfThumbnail } = await import('../lib/pdf-thumbnails.mjs');
    if (token !== request) return;
    task = loadPdfThumbnails(bytes);
    previewTask = task;
    const pdf = await task.promise;
    for (const page of pages) {
      if (token !== request) return;
      try {
        await renderPdfThumbnail(pdf, page.index + 1, page.canvas);
        page.canvas.hidden = false;
        page.placeholder.hidden = true;
      } catch {
        // Page labels and export stay usable when a thumbnail cannot be drawn.
      }
    }
  } catch {
    // Rendering is optional. The page controls operate on the original PDF.
  } finally {
    if (task && previewTask === task) {
      previewTask = undefined;
      await task.destroy().catch(() => {});
    }
  }
}

async function openPdf(read, name) {
  const token = ++request;
  if (previewTask) {
    void previewTask.destroy().catch(() => {});
    previewTask = undefined;
  }
  documentState = undefined;
  pageList.replaceChildren();
  save.disabled = reset.disabled = true;
  status.textContent = 'Opening PDF…';
  try {
    const bytes = await read();
    if (token !== request) return;
    const source = await PDFDocument.load(bytes);
    if (token !== request) return;
    const count = source.getPageCount();
    if (count === 0 || count > maxPages) {
      status.textContent = 'Choose a PDF with 1 to ' + maxPages + ' pages.';
      return;
    }
    const pages = source.getPageIndices().map(makePage);
    documentState = { source, name, pages, exporting: false };
    pageList.append(...pages.map(page => page.row));
    reset.disabled = false;
    syncPages();
    void showThumbnails(bytes.slice(), [...pages], token);
  } catch {
    if (token === request) status.textContent = 'This PDF could not be opened. Try a valid, unlocked PDF.';
  }
}

async function samplePdf() {
  const sample = await PDFDocument.create();
  const font = await sample.embedFont(StandardFonts.HelveticaBold);
  const headings = ['Trip notes', 'Packing checklist', 'Places to visit'];
  for (const [index, title] of headings.entries()) {
    const page = sample.addPage([420, 540]);
    page.drawRectangle({ x: 0, y: 410, width: 420, height: 130, color: rgb(.18, .15, .32) });
    page.drawText(title, { x: 30, y: 460, size: 25, font, color: rgb(.95, .97, .65) });
    page.drawText('Sample page ' + (index + 1), { x: 30, y: 365, size: 16, font });
  }
  return sample.save();
}

fileInput.addEventListener('change', () => {
  const [file] = fileInput.files;
  if (!file) return;
  if (!file.size || file.size > maxBytes) {
    status.textContent = 'Choose a nonempty PDF up to 50 MB.';
    return;
  }
  openPdf(async () => new Uint8Array(await file.arrayBuffer()), file.name);
});
$('#pdf-sample').addEventListener('click', () => {
  fileInput.value = '';
  openPdf(samplePdf, 'many-doors-sample.pdf');
});
reset.addEventListener('click', () => {
  documentState.pages.sort((first, second) => first.index - second.index);
  for (const page of documentState.pages) {
    page.selected = page.checkbox.checked = true;
    pageList.append(page.row);
  }
  syncPages();
});
save.addEventListener('click', async () => {
  const current = documentState;
  const indices = current.pages.filter(page => page.selected).map(page => page.index);
  if (!indices.length || current.exporting) return;
  current.exporting = true;
  save.disabled = true;
  status.textContent = 'Preparing download…';
  try {
    const output = await PDFDocument.create();
    const pages = await output.copyPages(current.source, indices);
    for (const page of pages) output.addPage(page);
    const bytes = await output.save();
    if (current !== documentState) return;
    const name = current.name.replace(/\.pdf$/i, '') + '-selected.pdf';
    downloadBrowserFile(name, bytes, 'application/pdf');
    status.textContent = 'Downloaded ' + pages.length + (pages.length === 1 ? ' page.' : ' pages.');
  } catch {
    if (current === documentState) status.textContent = 'The selection could not be exported. Try fewer pages.';
  } finally {
    current.exporting = false;
    if (current === documentState) save.disabled = !current.pages.some(page => page.selected);
  }
});
