import { $, $$ } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const layoutChallenges = {
  free: { goal: 'Change a setting to see what happens.' },
  center: { goal: 'Put all three items in a row and center them on both axes.', direction: 'row', justifyContent: 'center', alignItems: 'center' },
  edges: { goal: 'Use a row, spread the items to both edges, and align them at the top.', direction: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  stack: { goal: 'Stack the items in a column and center them across it.', direction: 'column', alignItems: 'center' },
};
const layoutForm = $('#layout-controls');
function updateLayout() {
  const mode = $('#layout-mode').value;
  const columns = Number($('#grid-columns').value);
  const direction = $('#direction').value;
  const justifyContent = $('#justify').value;
  const alignItems = $('#align').value;
  const gap = $('#gap').value + 'px';
  const width = $('#layout-width').value + 'px';
  const isGrid = mode === 'grid';
  const display = isGrid ? 'grid' : 'flex';
  const gridTemplateColumns = isGrid ? 'repeat(' + columns + ', minmax(0, 1fr))' : '';
  for (const control of $$('[data-flex-control]', layoutForm)) control.hidden = isGrid;
  $('#grid-columns-field').hidden = !isGrid;
  Object.assign($('#layout-demo').style, { display, gridTemplateColumns, flexDirection: direction,
    justifyContent: isGrid ? '' : justifyContent, alignItems: isGrid ? '' : alignItems, gap, width });
  $('#gap-value').value = $('#gap').value;
  $('#width-value').value = $('#layout-width').value;
  $('#layout-code').textContent = `.container {
  display: ${display};
${isGrid ? '  grid-template-columns: ' + gridTemplateColumns + ';' :
  '  flex-direction: ' + direction + ';\n  justify-content: ' + justifyContent + ';\n  align-items: ' + alignItems + ';'}
  gap: ${gap};
  width: ${width};
}`;
  const { goal, ...target } = layoutChallenges[$('#layout-challenge').value];
  $('#layout-goal').textContent = goal;
  const current = { direction, justifyContent, alignItems };
  reportChallenge({ mode, direction, justifyContent, alignItems, columns, gap: Number($('#gap').value) });
  const settings = isGrid ? [] : Object.entries(target);
  $('#layout-status').textContent = settings.length && settings.every(([key, value]) => current[key] === value)
    ? 'Challenge complete.' : '';
}
layoutForm.addEventListener('input', updateLayout);
layoutForm.addEventListener('submit', event => event.preventDefault());
updateLayout();
