import { gameCatalog } from './game-progress.mjs';

const dailyCards = [...document.querySelectorAll('[data-kind="tool"]')]
  .filter(card => gameCatalog[card.dataset.id]?.length)
  .sort((left, right) => Number(left.dataset.order) - Number(right.dataset.order));
const dailyDay = Math.floor(Date.now() / 86_400_000);
if (dailyCards.length) {
  const card = dailyCards[dailyDay % dailyCards.length];
  const choices = gameCatalog[card.dataset.id];
  const goal = choices[Math.floor(dailyDay / dailyCards.length) % choices.length];
  const link = document.querySelector('#daily-link');
  link.href = card.querySelector('.catalog-card-link').href + '#challenge=' + encodeURIComponent(goal.id);
  document.querySelector('#daily-title').textContent = card.querySelector('h3').textContent + ' · ' + goal.title;
  document.querySelector('#daily-challenge').hidden = false;
}
