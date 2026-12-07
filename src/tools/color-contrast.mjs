import { $$ } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

function relativeLuminance(hex) {
  const components = hex.slice(1).match(/.{2}/g).map(pair => parseInt(pair, 16) / 255);
  const [red, green, blue] = components.map(channel =>
    channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4);
  return .2126 * red + .7152 * green + .0722 * blue;
}

function contrastRatio(foreground, background) {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);
  return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
}

const foreground = document.querySelector('#foreground');
const background = document.querySelector('#background');
const preview = document.querySelector('#preview');

function update() {
  const ratio = contrastRatio(foreground.value, background.value);
  reportChallenge({ ratio, changed: foreground.value !== foreground.defaultValue || background.value !== background.defaultValue });
  preview.style.color = foreground.value;
  preview.style.backgroundColor = background.value;
  document.querySelector('#foreground-value').textContent = foreground.value.toUpperCase();
  document.querySelector('#background-value').textContent = background.value.toUpperCase();
  // Keep a value just below a threshold from rounding up to it in the display.
  const shown = Math.floor((ratio + Number.EPSILON) * 100) / 100;
  document.querySelector('#ratio').textContent = shown.toFixed(2) + ':1';
  document.querySelector('#normal').textContent = 'Normal text · ' + (ratio >= 4.5 ? 'Pass' : 'Below AA');
  document.querySelector('#large').textContent = 'Large text · ' + (ratio >= 3 ? 'Pass' : 'Below AA');
}

const palettes = { ink: ['#000000', '#ffffff'], gray: ['#888888', '#ffffff'], mint: ['#0d3340', '#a5f1d3'] };
for (const button of $$('[data-palette]')) {
  button.addEventListener('click', () => {
    [foreground.value, background.value] = palettes[button.dataset.palette];
    update();
  });
}

for (const control of [foreground, background]) control.addEventListener('input', update);
document.querySelector('[data-action="swap"]').addEventListener('click', () => {
  [foreground.value, background.value] = [background.value, foreground.value];
  update();
});
document.querySelector('[data-action="reset"]').addEventListener('click', () => {
  foreground.value = foreground.defaultValue;
  background.value = background.defaultValue;
  update();
});
update();
