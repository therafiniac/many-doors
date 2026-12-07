const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

function numberValue(input) {
  return input.validity.valid && input.value.trim() ? input.valueAsNumber : NaN;
}

function loadToolData(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function storeToolData(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // The current session can still use the tool.
  }
}

function formatMoney(minor, currency) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(minor / 100);
}

function putRows(target, rows) {
  target.replaceChildren();
  for (const [name, text] of rows) {
    const row = document.createElement('div');
    const label = document.createElement('dt');
    const value = document.createElement('dd');
    label.textContent = name;
    value.textContent = text;
    row.append(label, value);
    target.append(row);
  }
}
