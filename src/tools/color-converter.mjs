import { $, putRows } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

function byte(value) { return Math.round(value); }
function hexByte(value) { return byte(value).toString(16).toUpperCase().padStart(2, '0'); }
function hexRgba([red, green, blue, alpha]) { return '#' + [red, green, blue, ...(alpha === 255 ? [] : [alpha])].map(hexByte).join(''); }
function parseHex(value) {
  let text = value.trim().replace(/^#/, '');
  if (!/^(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i.test(text)) return null;
  if (text.length < 5) text = [...text].map(part => part + part).join('');
  const fields = text.match(/../g).map(part => parseInt(part, 16));
  return fields.length === 4 ? fields : [...fields, 255];
}
function hslToRgb(hue, saturation, lightness) {
  const h = (hue % 360 + 360) % 360 / 60;
  const s = saturation / 100;
  const l = lightness / 100;
  const chroma = (1 - Math.abs(2 * l - 1)) * s;
  const other = chroma * (1 - Math.abs(h % 2 - 1));
  const shift = l - chroma / 2;
  return [[chroma, other, 0],[other, chroma, 0],[0, chroma, other],[0, other, chroma],[other, 0, chroma],[chroma, 0, other]][Math.floor(h)]
    .map(channel => byte((channel + shift) * 255));
}
function rgbToHsl([r, g, b]) {
  const [red, green, blue] = [r, g, b].map(value => value / 255);
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const diff = max - min;
  const l = (max + min) / 2;
  if (!diff) return [0, 0, l * 100];
  const hue = max === red ? (green - blue) / diff : max === green ? (blue - red) / diff + 2 : (red - green) / diff + 4;
  return [(hue * 60 + 360) % 360, 100 * diff / (1 - Math.abs(2 * l - 1)), l * 100];
}
function parseColor(mode, value) {
  if (mode === 'hex') return parseHex(value);
  const fn = value.trim().match(/^(rgba?|hsla?)\((.*)\)$/i);
  if (fn && !fn[1].toLowerCase().startsWith(mode)) return null;
  const fields = (fn ? fn[2] : value).trim().split(/(?:\s*[,/]\s*|\s+)/);
  if (![3, 4].includes(fields.length)) return null;
  const part = field => /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)%?$/.test(field) ? Number(field.replace(/%$/, '')) : NaN;
  const [a,b,c] = fields.slice(0, 3).map(part);
  const alpha = fields.length === 4 ? part(fields[3]) / (fields[3].endsWith('%') ? 100 : 1) : 1;
  if (![a,b,c,alpha].every(Number.isFinite) || alpha < 0 || alpha > 1) return null;
  if (mode === 'rgb') {
    const rgb = [a,b,c].map((channel, index) => fields[index].endsWith('%') ? channel * 255 / 100 : channel);
    if (rgb.some(channel => channel < 0 || channel > 255)) return null;
    return [...rgb.map(byte), byte(alpha * 255)];
  }
  if (fields[0].endsWith('%') || !fields[1].endsWith('%') || !fields[2].endsWith('%') || b < 0 || b > 100 || c < 0 || c > 100) return null;
  return [...hslToRgb(a % 360, b, c), byte(alpha * 255)];
}

const formatExamples = { hex: 'Enter #RGB, #RGBA, #RRGGBB, or #RRGGBBAA.', rgb: 'Example: rgb(51, 102, 153) or rgba(51, 102, 153, 0.5).', hsl: 'Example: hsl(210, 50%, 40%).' };
const fallbackColors = { hex: '#A99AF9', rgb: 'rgb(169, 154, 249)', hsl: 'hsl(249, 89%, 79%)' };
let convertedColor;
function formatColor(rgba) {
  const [r,g,b,a] = rgba;
  const hsl = rgbToHsl(rgba).map(value => Number(value.toFixed(2)));
  const alpha = Number((a / 255).toFixed(3));
  return {
    hex: hexRgba(rgba),
    rgb: a === 255 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${alpha})`,
    hsl: a === 255 ? `hsl(${hsl[0]}, ${hsl[1]}%, ${hsl[2]}%)` : `hsla(${hsl[0]}, ${hsl[1]}%, ${hsl[2]}%, ${alpha})`,
  };
}
function updateColorFormat() {
  const mode = $('#color-format').value;
  const rgba = parseColor(mode, $('#color-format-input').value);
  const results = $('#color-format-results');
  $('#color-format-example').textContent = formatExamples[mode];
  $('#converted-swatch').hidden = !rgba;
  if (!rgba) {
    results.replaceChildren();
    $('#color-format-status').textContent = 'Enter a color in the selected format.';
    reportChallenge(null);
    return;
  }
  convertedColor = formatColor(rgba);
  $('#color-format-picker').value = convertedColor.hex.slice(0, 7);
  $('#converted-swatch span').style.background = convertedColor.hex;
  putRows(results, [['HEX', convertedColor.hex], ['RGB', convertedColor.rgb], ['HSL', convertedColor.hsl], ['Opacity', (rgba[3] / 255 * 100).toFixed(1) + '%']]);
  $('#color-format-status').textContent = '';
  reportChallenge({ mode, hex: convertedColor.hex, alpha: rgba[3] });
}
$('#color-format-form').addEventListener('input', event => {
  const mode = $('#color-format').value;
  if (event.target.id === 'color-format') $('#color-format-input').value = convertedColor?.[mode] ?? fallbackColors[mode];
  if (event.target.id === 'color-format-picker') $('#color-format-input').value = formatColor(parseHex(event.target.value))[mode];
  updateColorFormat();
});
$('#color-format-form').addEventListener('submit', event => event.preventDefault());
updateColorFormat();
