import { $ } from './playground-ui.mjs';
import { copyBrowserText } from './browser-output.mjs';
import { bindFileHandoff, receiveFileHandoff } from './file-handoff.mjs';

const sizes = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
export function fileSize(bytes) {
  return bytes < 1_000_000 ? sizes.format(bytes / 1000) + ' KB' : sizes.format(bytes / 1_000_000) + ' MB';
}

export function fileStem(name) {
  return name.replace(/\.[^.]*$/, '').slice(0, 100) || 'document';
}

export function mountFileWorkflow(process, {
  minFiles = 1, maxFiles = 1, maxBytes = 50_000_000, zipName, nextTool, acceptHandoff = false,
} = {}) {
  const form = $('#file-workflow');
  const controls = $('#file-controls');
  const input = $('#source-files');
  const list = $('#file-order');
  const output = $('#file-results');
  const outputText = $('#file-output-text');
  const copy = $('#file-copy');
  const status = $('#file-status');
  const submit = $('button[type="submit"]', form);
  const urls = [];
  let files = [];
  const initialMessage = status.textContent;

  function clearOutput() {
    urls.splice(0).forEach(url => URL.revokeObjectURL(url));
    output.replaceChildren();
    if (outputText) {
      outputText.value = '';
      outputText.hidden = true;
      copy?.setAttribute('hidden', '');
    }
  }

  copy?.addEventListener('click', async () => {
    const value = outputText?.value;
    if (!value) return;
    const copied = await copyBrowserText(value, outputText);
    if (outputText.value === value) status.textContent = copied ? 'Copied.' : 'Output selected. Use your device’s Copy command.';
  });

  function makeDownload(name, blob, label = 'Download ' + name) {
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    urls.push(url);
    link.href = url;
    link.download = name;
    link.className = 'button button-subtle';
    link.textContent = label;
    return link;
  }

  function addZipDownload(downloads) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button button-bright';
    button.textContent = 'Download all as ZIP';
    button.addEventListener('click', async () => {
      button.disabled = true;
      status.textContent = 'Packing ' + downloads.length + ' files…';
      try {
        const { zipResults } = await import('../lib/result-zip.mjs');
        const archive = await zipResults(downloads);
        if (button.isConnected) {
          const link = makeDownload(zipName, archive, button.textContent);
          link.className = button.className;
          button.replaceWith(link);
          link.focus();
          link.click();
          status.textContent = 'The ZIP is ready.';
        }
      } catch {
        if (button.isConnected) status.textContent = 'Could not create a ZIP. The individual downloads are still available.';
      } finally {
        button.disabled = false;
      }
    });
    output.append(button);
  }

  function showFiles(focus) {
    if (!list) return;
    list.replaceChildren();
    for (const [index, file] of files.entries()) {
      const row = document.createElement('li');
      const name = document.createElement('span');
      name.textContent = file.name + ' · ' + fileSize(file.size);
      const actions = document.createElement('div');
      actions.className = 'lab-actions';
      for (const [text, offset] of [['Move up', -1], ['Move down', 1]]) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'button button-subtle';
        button.textContent = text;
        button.setAttribute('aria-label', text + ' for ' + file.name);
        const next = index + offset;
        button.disabled = next < 0 || next >= files.length;
        button.addEventListener('click', () => {
          [files[index], files[next]] = [files[next], files[index]];
          clearOutput();
          status.textContent = 'File order updated.';
          showFiles({ index: next, offset });
        });
        actions.append(button);
      }
      row.append(name, actions);
      list.append(row);
      if (focus?.index === index) {
        const buttons = [...actions.children];
        const preferred = buttons[focus.offset < 0 ? 0 : 1];
        (preferred.disabled ? buttons.find(button => !button.disabled) : preferred)?.focus();
      }
    }
  }

  input.addEventListener('change', () => {
    clearOutput();
    files = [...input.files];
    showFiles();
    submit.disabled = files.length < minFiles || files.length > maxFiles;
    status.textContent = files.length < minFiles ? initialMessage
      : files.length > maxFiles ? 'Choose at most ' + maxFiles + ' files.'
      : files.length === 1 ? 'File selected.' : files.length + ' files selected.';
  });

  controls.addEventListener('input', event => {
    if (event.target === input) return;
    clearOutput();
    status.textContent = files.length >= minFiles && files.length <= maxFiles ? 'Settings updated.' : initialMessage;
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (controls.disabled || files.length < minFiles || files.length > maxFiles) return;
    clearOutput();
    if (files.some(file => !file.size) || files.reduce((total, file) => total + file.size, 0) > maxBytes) {
      status.textContent = 'Choose nonempty files totaling at most ' + fileSize(maxBytes) + '.';
      return;
    }
    const values = new FormData(form);
    controls.disabled = true;
    status.textContent = 'Processing files…';
    try {
      const result = await process(files, values, message => { status.textContent = message; });
      if (result.preview) output.append(result.preview);
      if (outputText && result.text) {
        outputText.value = result.text;
        outputText.hidden = false;
        copy?.removeAttribute('hidden');
      }
      const { downloads } = result;
      if (zipName && downloads.length > 1) addZipDownload(downloads);
      for (const { name, blob } of downloads) output.append(makeDownload(name, blob));
      if (nextTool && downloads.length === 1 && downloads[0].blob.size <= nextTool.maxBytes) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'button button-bright';
        button.textContent = 'Send to ' + nextTool.label;
        bindFileHandoff(button, { ...nextTool, getFile: () => downloads[0], status });
        output.append(button);
      }
      status.textContent = result.message;
    } catch (error) {
      clearOutput();
      status.textContent = error.message || 'The files could not be processed.';
    } finally {
      controls.disabled = false;
    }
  });

  window.addEventListener('pagehide', event => { if (!event.persisted) clearOutput(); });
  if (acceptHandoff) receiveFileHandoff(input, status);
}
