import { experienceScore, gameStorage, gameSummary, readWins } from './game-progress.mjs';

function updateGameDashboard() {
  const wins = readWins();
  const { xp, earned, explored, mastered, level } = gameSummary(wins);
  document.querySelector('#level').textContent = 'Level ' + level;
  document.querySelector('#total-xp').textContent = xp + ' XP';
  document.querySelector('#challenge-total').textContent = earned + (earned === 1 ? ' challenge complete' : ' challenges complete');
  const progress = document.querySelector('#level-progress');
  progress.value = xp % 100;
  document.querySelector('#next-level').textContent = 100 - progress.value + ' XP to Level ' + (level + 1);
  const badges = [
    ['first', earned >= 1],
    ['explorer', explored >= 4],
    ['master', mastered >= 1],
  ];
  for (const [badge, unlocked] of badges) {
    const item = document.querySelector('[data-badge="' + badge + '"]');
    item.classList.toggle('unlocked', unlocked);
    item.querySelector('.badge-state').textContent = unlocked ? 'Unlocked' : 'Locked';
  }
  for (const card of document.querySelectorAll('[data-kind="tool"]')) {
    const { earned, total } = experienceScore(card.dataset.id, wins);
    if (total) card.querySelector('.progress-caption').textContent = earned + ' of ' + total + ' challenges';
  }
}

updateGameDashboard();
window.addEventListener('pageshow', updateGameDashboard);
window.addEventListener('storage', event => { if (event.key === null || event.key.startsWith(gameStorage + ':')) updateGameDashboard(); });

document.querySelector('#surprise').addEventListener('click', () => {
  const entries = [...document.querySelectorAll('[data-kind="tool"]')];
  const pending = entries.filter(card => {
    const { earned, total } = experienceScore(card.dataset.id);
    return earned < total;
  });
  const choices = pending.length ? pending : entries;
  const choice = choices[Math.floor(Math.random() * choices.length)];
  if (choice) location.href = choice.querySelector('.catalog-card-link').href;
});
