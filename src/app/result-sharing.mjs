import { copyBrowserText, downloadBrowserFile } from './browser-output.mjs';
import { experienceId } from './page-data.mjs';

for (const panel of document.querySelectorAll('[data-share-result]')) {
  const actions = document.createElement('div');
  actions.className = 'result-share';
  actions.innerHTML = `<button class="button button-subtle" type="button" data-copy-result>Copy result</button>
    <button class="button button-subtle" type="button" data-save-result>Download text</button>
    <p role="status" class="result-share-status"></p><textarea hidden aria-label="Result text" readonly></textarea>`;
  panel.append(actions);
  const status = actions.querySelector('p');
  const fallback = actions.querySelector('textarea');
  const clean = value => value?.trim();
  function resultText() {
    const elements = [...panel.querySelectorAll('output, dl > div, [data-share-note]')]
      .filter(element => !element.closest('[hidden]'));
    const lines = elements.map(element => {
      if (element.matches('dl > div')) return [clean(element.querySelector('dt')?.textContent), clean(element.querySelector('dd')?.textContent)].filter(Boolean).join(': ');
      return clean(element.matches('output') ? element.value : element.textContent);
    }).filter(line => line && line !== '—' && !line.endsWith(': —'));
    return lines.length ? [document.querySelector('h1').textContent, ...lines].join('\n') : '';
  }
  actions.querySelector('[data-copy-result]').addEventListener('click', async () => {
    const value = resultText();
    if (!value) { status.textContent = 'Calculate a result first.'; return; }
    fallback.hidden = true;
    status.textContent = await copyBrowserText(value, fallback) ? 'Copied result.' : 'Result selected. Use your device’s Copy command.';
  });
  actions.querySelector('[data-save-result]').addEventListener('click', () => {
    const value = resultText();
    if (!value) { status.textContent = 'Calculate a result first.'; return; }
    downloadBrowserFile(experienceId + '-result.txt', value + '\n');
    status.textContent = 'Result ready as a text file.';
  });
}
