import { gameCatalog } from './game-progress.mjs';
import { readPageData } from './page-data.mjs';

const dailyTools = readPageData('progress-tools').filter(tool => gameCatalog[tool.id]?.length);
const dailyDay = Math.floor(Date.now() / 86_400_000);
if (dailyTools.length) {
  const tool = dailyTools[dailyDay % dailyTools.length];
  const choices = gameCatalog[tool.id];
  const goal = choices[Math.floor(dailyDay / dailyTools.length) % choices.length];
  const link = document.querySelector('#daily-link');
  link.href = tool.href + '#challenge=' + encodeURIComponent(goal.id);
  document.querySelector('#daily-title').textContent = tool.title + ' · ' + goal.title;
  document.querySelector('#daily-challenge').hidden = false;
}
