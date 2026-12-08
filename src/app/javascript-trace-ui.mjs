import { escape } from '../lib/html.mjs';
import { javascriptTraces } from '../lib/javascript-traces.mjs';
import './javascript-trace.css';

export function mountJavascriptTrace(root, { onPrediction, exercise } = {}) {
  const lab = javascriptTraces[root.dataset.jsTrace];
  root.classList.add('js-trace');
  root.innerHTML = `
    <div class="trace-source">
      ${exercise ? `<div class="trace-scenarios" role="group" aria-label="Compare examples">
        <button class="button" type="button" data-trace-scenario="0" aria-pressed="true">Original</button>
        <button class="button" type="button" data-trace-scenario="1" aria-pressed="false">Try variation</button>
      </div>
      <p class="trace-scenario-prompt"></p>` : `<label class="trace-example">Example
        <select data-trace-example>${lab.examples.map((item, index) => `<option value="${index}">${escape(item.title)}</option>`).join('')}</select>
      </label>`}
      <ol class="trace-code" aria-label="JavaScript code"></ol>
      <details class="trace-prediction" open>
        <summary>Predict the console order</summary>
        <div data-trace-choices></div>
        <button class="button" type="button" data-trace-check>Check prediction</button>
        <p data-trace-feedback role="status"></p>
      </details>
    </div>
    <div class="trace-playback">
      <div class="trace-controls">
        <button class="button" type="button" data-trace-reset>Reset</button>
        <button class="button" type="button" data-trace-back>Back</button>
        <button class="button trace-next" type="button" data-trace-next>Step</button>
        <span class="trace-count"></span>
      </div>
      <p class="trace-current" hidden><code></code></p>
      <p class="trace-message" role="status"></p>
      <div class="trace-board">
        ${Object.entries(lab.lanes).map(([key, label]) => `<div class="trace-lane" data-lane="${key}">
          <h3>${label}</h3><ol aria-label="${label}"></ol>
        </div>`).join('')}
      </div>
      ${exercise ? '<button class="button trace-followup" type="button" data-trace-try hidden>Try variation</button>' : ''}
    </div>`;
  const find = selector => root.querySelector(selector);
  const examplePicker = find('[data-trace-example]');
  const code = find('.trace-code');
  const prediction = find('.trace-prediction');
  const choiceList = find('[data-trace-choices]');
  const check = find('[data-trace-check]');
  const feedback = find('[data-trace-feedback]');
  const back = find('[data-trace-back]');
  const next = find('[data-trace-next]');
  const currentLine = find('.trace-current');
  const tryVariation = find('[data-trace-try]');
  const lanes = [...root.querySelectorAll('[data-lane]')];
  const scenarioButtons = [...root.querySelectorAll('[data-trace-scenario]')];
  let scenario = 0;
  let example;
  let expected;
  let outputChoices;
  let position;
  let started;

  function update() {
    const frame = example.frames[position];
    for (const [index, line] of [...code.children].entries()) {
      if (index + 1 === frame.line) line.setAttribute('aria-current', 'step');
      else line.removeAttribute('aria-current');
    }
    currentLine.hidden = !frame.line;
    currentLine.firstElementChild.textContent = frame.line
      ? frame.line + ' · ' + example.lines[frame.line - 1].trim()
      : '';
    for (const lane of lanes) {
      const key = lane.dataset.lane;
      lane.classList.toggle('trace-active', frame.lane === key);
      const list = lane.querySelector('ol');
      const values = frame.lanes[key];
      const markup = (values.length ? values : ['Empty']).map(value =>
        `<li${values.length ? '' : ' class="trace-empty"'}>${escape(value)}</li>`).join('');
      if (list.innerHTML !== markup) list.innerHTML = markup;
    }
    const finished = position === example.frames.length - 1;
    find('.trace-message').textContent = frame.message;
    if (tryVariation) tryVariation.hidden = !finished || scenario !== 0;
    find('.trace-count').textContent = `Step ${position} of ${example.frames.length - 1}`;
    back.setAttribute('aria-disabled', String(position === 0));
    next.setAttribute('aria-disabled', String(finished));
  }

  function reset() {
    position = 0;
    started = false;
    const guided = exercise?.scenarios[scenario];
    example = guided ? lab.examples.find(item => item.id === guided.example) : lab.examples[Number(examplePicker.value)];
    expected = guided ? example.frames.at(-1).lanes.console : example.order;
    code.innerHTML = example.lines.map((line, index) =>
      `<li><span aria-hidden="true">${index + 1}</span><code>${escape(line)}</code></li>`).join('');
    feedback.textContent = '';
    prediction.hidden = !expected;
    check.disabled = false;
    if (guided) {
      find('.trace-scenario-prompt').textContent = guided.prompt;
      scenarioButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === scenario)));
      outputChoices = [...guided.alternatives, expected].sort((left, right) => left.join().localeCompare(right.join()));
      choiceList.innerHTML = outputChoices.map((output, index) =>
        `<label class="trace-output-choice"><input type="radio" name="output-${root.dataset.jsTrace}" value="${index}">
          <span>${escape(output.join(' → '))}</span></label>`).join('');
    } else {
      const options = [...(expected ?? [])].sort().map(value => `<option>${escape(value)}</option>`).join('');
      choiceList.innerHTML = (expected ?? []).map((_, index) =>
        `<label>Log ${index + 1}<select><option value="">Pick output</option>${options}</select></label>`).join('');
    }
    update();
  }

  check.addEventListener('click', () => {
    const chosen = [...choiceList.querySelectorAll('select')].map(input => input.value);
    const correct = exercise ? outputChoices[Number(choiceList.querySelector(':checked')?.value)] === expected
      : expected.every((value, index) => value === chosen[index]);
    feedback.textContent = correct ? 'Correct. Step through the trace to see why.' : 'Check the order again before stepping.';
    if (correct && example.challenge) onPrediction?.(example.challenge);
  });
  next.addEventListener('click', () => {
    if (position >= example.frames.length - 1) return;
    if (!started) {
      started = true;
      check.disabled = true;
      for (const input of choiceList.querySelectorAll('input, select')) input.disabled = true;
      if (expected && !feedback.textContent) feedback.textContent = 'Reset to make a new prediction.';
    }
    position++;
    update();
  });
  back.addEventListener('click', () => {
    if (!position) return;
    position--;
    update();
  });
  find('[data-trace-reset]').addEventListener('click', reset);
  examplePicker?.addEventListener('change', reset);
  tryVariation?.addEventListener('click', () => {
    scenarioButtons[1].click();
    scenarioButtons[1].focus();
  });
  for (const [index, button] of scenarioButtons.entries()) {
    button.addEventListener('click', () => {
      if (scenario === index) return;
      scenario = index;
      reset();
    });
  }
  reset();
}
