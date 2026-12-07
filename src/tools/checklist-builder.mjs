import { $, loadToolData, storeToolData } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const listKey = 'many-doors:checklist:v1';
const listDefault = { title: 'My checklist', tasks: [] };
const savedList = loadToolData(listKey, listDefault);
const checklist = Array.isArray(savedList.tasks) ? savedList : structuredClone(listDefault);
let listUndo;
const taskList = $('#checklist-items');
const taskInput = $('#checklist-input');
$('#checklist-title').value = checklist.title;

function showChecklist() {
  const done = checklist.tasks.filter(task => task.done).length;
  $('#checklist-heading').textContent = checklist.title.trim() || 'My checklist';
  $('#checklist-status').textContent = checklist.tasks.length ? done + ' of ' + checklist.tasks.length + ' complete' : 'Add a task to get started.';
  $('#checklist-clear').disabled = done === 0;
  $('#checklist-undo').hidden = !listUndo;
  $('#checklist-add').disabled = checklist.tasks.length >= 80;
  storeToolData(listKey, checklist);
  reportChallenge({ total: checklist.tasks.length, done });
}
function drawTasks() {
  taskList.replaceChildren();
  for (const [index, task] of checklist.tasks.entries()) {
    const item = document.createElement('li');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done;
    const label = document.createElement('label');
    const name = document.createElement('span');
    name.textContent = task.text;
    label.append(checkbox, name);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'button button-subtle';
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', 'Remove ' + task.text);
    checkbox.addEventListener('change', () => {
      task.done = checkbox.checked;
      item.classList.toggle('checked', task.done);
      showChecklist();
    });
    remove.addEventListener('click', () => {
      removeChecklistTasks([index]);
      taskInput.focus();
    });
    item.classList.toggle('checked', task.done);
    item.append(label, remove);
    taskList.append(item);
  }
  showChecklist();
}
function removeChecklistTasks(indices) {
  const group = new Set(indices);
  listUndo = checklist.tasks.map((task, index) => ({ task, index })).filter(item => group.has(item.index));
  checklist.tasks = checklist.tasks.filter((_, index) => !group.has(index));
  drawTasks();
}
$('#checklist-form').addEventListener('submit', event => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text || checklist.tasks.length >= 80) return;
  checklist.tasks.push({ text, done: false });
  taskInput.value = '';
  taskInput.focus();
  drawTasks();
});
$('#checklist-title').addEventListener('input', () => { checklist.title = $('#checklist-title').value; showChecklist(); });
$('#checklist-clear').addEventListener('click', () => {
  const indices = checklist.tasks.flatMap((task, index) => task.done ? [index] : []);
  if (!indices.length) return;
  removeChecklistTasks(indices);
  $('#checklist-undo').focus();
});
$('#checklist-undo').addEventListener('click', () => {
  if (!listUndo) return;
  if (checklist.tasks.length + listUndo.length > 80) {
    $('#checklist-status').textContent = 'Make room in the list before restoring those tasks.';
    return;
  }
  for (const { task, index } of listUndo) checklist.tasks.splice(index, 0, task);
  listUndo = null;
  drawTasks();
  taskInput.focus();
});
$('#checklist-print').addEventListener('click', () => window.print());
drawTasks();
