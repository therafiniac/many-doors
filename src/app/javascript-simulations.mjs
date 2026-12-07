import { escape } from '../lib/html.mjs';

export const javascriptDemos = {
  'js-values': {
    title: 'Numbers or strings?',
    description: 'Change the quantity, then switch the type. JavaScript uses the same + symbol for two different operations.',
    input: { label: 'Quantity', min: 0, max: 99, value: 3 },
    choices: { number: 'Number', string: 'String' },
    result(quantity, choice) {
      const left = choice === 'string' ? String(quantity) : quantity;
      return { code: `const quantity = ${JSON.stringify(left)};\nquantity + 5;`, output: JSON.stringify(left + 5) };
    },
  },
  'js-logic': {
    title: 'Find the checkout boundary',
    description: 'Move the subtotal below, at, and above 30 to see which message appears.',
    input: { label: 'Order subtotal', min: 0, max: 70, value: 30 },
    result(subtotal) {
      return { code: `const subtotal = ${subtotal};\nsubtotal >= 30 ? "Free delivery" : "Delivery fee applies";`, output: subtotal >= 30 ? 'Free delivery' : 'Delivery fee applies' };
    },
  },
  'js-arrays': {
    title: 'Transform a list',
    description: 'Double each price or keep only the prices that meet your minimum.',
    input: { label: 'Minimum price', min: 0, max: 40, value: 15 },
    choices: { map: 'Double prices', filter: 'Filter prices' },
    result(minimum, choice) {
      const prices = [8, 13, 21];
      const filtering = choice === 'filter';
      return {
        code: `const prices = [8, 13, 21];\nprices.${filtering ? `filter(price => price >= ${minimum})` : 'map(price => price * 2)'};`,
        output: JSON.stringify(filtering ? prices.filter(price => price >= minimum) : prices.map(price => price * 2)),
      };
    },
  },
};

export function javascriptSimulation(type, current) {
  const demo = javascriptDemos[type];
  const choice = current.demoChoice ?? Object.keys(demo.choices ?? {})[0];
  const value = current.demoValue ?? demo.input.value;
  const result = demo.result(value, choice);
  const inputHidden = type === 'js-arrays' && choice !== 'filter';
  return `<section class="panel code-simulation"><h2>${demo.title}</h2><p>${demo.description}</p>
    ${demo.choices ? `<div class="filter-row">${Object.entries(demo.choices).map(([id, label]) => `<button type="button" class="filter ${id === choice ? 'active' : ''}" data-action="demo-choice" data-value="${id}" aria-pressed="${id === choice}">${label}</button>`).join('')}</div>` : ''}
    ${inputHidden ? '' : `<div class="cost-fields"><label>${demo.input.label}<input data-demo-input type="number" min="${demo.input.min}" max="${demo.input.max}" value="${value}"></label></div>`}
    <pre class="output"><code data-demo-code>${escape(result.code)}</code></pre>
    <output data-demo-output>${escape(result.output)}</output></section>`;
}

export function refreshJavascriptDemo(type, current, input, root) {
  const demo = javascriptDemos[type];
  const value = input.valueAsNumber;
  if (!Number.isFinite(value)) return;
  current.demoValue = Math.max(demo.input.min, Math.min(demo.input.max, Math.floor(value)));
  const choice = current.demoChoice ?? Object.keys(demo.choices ?? {})[0];
  const result = demo.result(current.demoValue, choice);
  root.querySelector('[data-demo-code]').textContent = result.code;
  root.querySelector('[data-demo-output]').value = result.output;
}
