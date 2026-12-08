import { PDFCheckBox, PDFDropdown, PDFTextField } from 'pdf-lib';
import { fileStem } from '../app/file-workflow.mjs';
import { $ } from '../app/playground-ui.mjs';
import { readPdfForm } from '../lib/pdf-file-tools.mjs';
import { flattenPdfForm } from '../lib/pdf-pages.mjs';

const form = $('#fill-pdf-form');
const input = $('#fill-pdf-source');
const controls = $('#fill-pdf-controls');
const fields = $('#fill-pdf-fields');
const flatten = $('#fill-pdf-flatten');
const status = $('#fill-pdf-status');
const download = $('#fill-pdf-download');
let file;
let editors = [];
let revision = 0;
let outputUrl;

function clearDownload() {
  if (outputUrl) URL.revokeObjectURL(outputUrl);
  outputUrl = undefined;
  download.removeAttribute('href');
  download.hidden = true;
}

function readValue(control) {
  if (control.type === 'checkbox') return control.checked;
  if (control.multiple) return [...control.selectedOptions].map(option => option.value);
  return control.value;
}

function fieldEditor(field, index) {
  if (field.isReadOnly()) return null;
  const name = field.getName();
  let control;
  if (field instanceof PDFTextField && !field.isRichFormatted()) {
    control = document.createElement(field.isMultiline() ? 'textarea' : 'input');
    if (control.tagName === 'INPUT') {
      control.type = field.isPassword() ? 'password' : 'text';
      control.className = 'tool-text-input';
    } else {
      control.rows = 4;
    }
    control.autocomplete = 'off';
    const maxLength = field.getMaxLength();
    if (maxLength !== undefined) control.maxLength = maxLength;
    control.value = field.getText() ?? '';
  } else if (field instanceof PDFCheckBox) {
    control = document.createElement('input');
    control.type = 'checkbox';
    control.checked = field.isChecked();
  } else if (field instanceof PDFDropdown) {
    const selected = field.getSelected();
    if (field.isEditable() && !field.isMultiselect()) {
      control = document.createElement('input');
      control.type = 'text';
      control.className = 'tool-text-input';
      control.value = selected[0] ?? '';
      const choices = document.createElement('datalist');
      choices.id = 'pdf-options-' + index;
      choices.append(...field.getOptions().map(value => new Option(value)));
      control.setAttribute('list', choices.id);
      fields.append(choices);
    } else {
      control = document.createElement('select');
      control.multiple = field.isMultiselect();
      if (control.multiple) control.size = Math.min(5, Math.max(2, field.getOptions().length));
      else control.add(new Option('No selection', ''));
      for (const option of field.getOptions()) control.add(new Option(option, option, false, selected.includes(option)));
    }
  } else {
    return null;
  }

  const label = document.createElement('label');
  if (control.type === 'checkbox') label.className = 'pdf-check';
  label.append(...(control.type === 'checkbox' ? [control, name] : [name, control]));
  fields.append(label);
  return { name, control, original: JSON.stringify(readValue(control)) };
}

function applyEdit(field, value) {
  if (field instanceof PDFTextField) field.setText(value || undefined);
  else if (field instanceof PDFCheckBox) {
    if (value) field.check();
    else field.uncheck();
  } else if (field instanceof PDFDropdown) {
    if (value.length) field.select(value);
    else field.clear();
  }
}

input.addEventListener('change', async () => {
  const request = ++revision;
  file = undefined;
  editors = [];
  fields.replaceChildren();
  clearDownload();
  controls.disabled = true;
  flatten.checked = false;
  const [candidate] = input.files;
  if (!candidate) {
    status.textContent = 'Choose a fillable PDF to begin.';
    return;
  }
  if (!candidate.size || candidate.size > 50_000_000) {
    status.textContent = 'Choose a nonempty PDF up to 50 MB.';
    return;
  }
  status.textContent = 'Looking for fillable fields…';
  try {
    const { form: pdfForm } = await readPdfForm(candidate);
    if (request !== revision) return;
    const allFields = pdfForm.getFields();
    if (allFields.length > 300) throw new Error('This form has more than 300 fields. Try a smaller form.');
    editors = allFields.map(fieldEditor).filter(Boolean);
    if (!editors.length) {
      status.textContent = 'No editable text fields, checkboxes, or dropdowns found.';
      return;
    }
    file = candidate;
    controls.disabled = false;
    status.textContent = 'Found ' + editors.length + (editors.length === 1 ? ' editable field.' : ' editable fields.');
    const skipped = allFields.length - editors.length;
    if (skipped) status.textContent += ' ' + skipped + (skipped === 1 ? ' other field was' : ' other fields were') + ' left out of the editor.';
  } catch (error) {
    if (request === revision) status.textContent = error.message || 'The PDF form could not be opened.';
  }
});

controls.addEventListener('input', clearDownload);
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!file || controls.disabled) return;
  const request = revision;
  const original = file;
  const flattened = flatten.checked;
  const edits = editors.flatMap(({ name, control, original }) => {
    const value = readValue(control);
    return JSON.stringify(value) === original ? [] : [{ name, value }];
  });
  clearDownload();
  controls.disabled = true;
  status.textContent = 'Preparing the filled PDF…';
  try {
    const { pdf, form: pdfForm } = await readPdfForm(original);
    for (const { name, value } of edits) {
      try {
        applyEdit(pdfForm.getField(name), value);
      } catch {
        throw new Error('Could not update the field “' + name + '”. Check its value and try again.');
      }
    }
    if (flattened) flattenPdfForm(pdf);
    const bytes = await pdf.save();
    if (request !== revision) return;
    outputUrl = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
    download.href = outputUrl;
    download.download = fileStem(original.name) + (flattened ? '-flattened.pdf' : '-filled.pdf');
    download.hidden = false;
    status.textContent = flattened ? 'Your flattened PDF is ready.' : 'Your editable PDF is ready.';
  } catch (error) {
    if (request === revision) status.textContent = error.message?.includes('WinAnsi')
      ? 'The standard PDF font cannot display one or more characters in these fields.'
      : error.message || 'The filled PDF could not be saved.';
  } finally {
    if (request === revision) controls.disabled = false;
  }
});

window.addEventListener('pagehide', event => {
  if (!event.persisted) clearDownload();
});
