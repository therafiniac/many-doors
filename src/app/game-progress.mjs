import { readPageData } from './page-data.mjs';

export const gameCatalog = readPageData('game-data');
export const gameStorage = 'many-doors:challenges:v1';
let sessionWins = {};

export function goalKey(experience, goal) {
  return experience + '/' + goal;
}

export function readWins() {
  const wins = { ...sessionWins };
  try {
    for (const [experience, goals] of Object.entries(gameCatalog)) {
      for (const goal of goals) {
        const key = goalKey(experience, goal.id);
        if (localStorage.getItem(gameStorage + ':' + key) === '1') wins[key] = true;
      }
    }
  } catch {
    // The current page remains playable when storage is unavailable.
  }
  return wins;
}

export function recordGoal(experience, goal) {
  const key = goalKey(experience, goal);
  const storageKey = gameStorage + ':' + key;
  if (sessionWins[key]) return false;
  try {
    if (localStorage.getItem(storageKey) === '1') return false;
    localStorage.setItem(storageKey, '1');
  } catch {
    // Fall back to the current page.
  }
  sessionWins[key] = true;
  return true;
}

export function experienceScore(experience, wins = readWins()) {
  const goals = gameCatalog[experience] ?? [];
  const earned = goals.filter(goal => wins[goalKey(experience, goal.id)] === true);
  return { earned: earned.length, total: goals.length, xp: earned.reduce((sum, goal) => sum + goal.xp, 0) };
}

export function gameSummary(wins = readWins()) {
  const scores = Object.keys(gameCatalog).map(experience => experienceScore(experience, wins));
  const xp = scores.reduce((sum, score) => sum + score.xp, 0);
  const earned = scores.reduce((sum, score) => sum + score.earned, 0);
  const explored = scores.filter(score => score.earned > 0).length;
  const mastered = scores.filter(score => score.total && score.earned === score.total).length;
  return { xp, earned, explored, mastered, level: 1 + Math.floor(xp / 100) };
}
