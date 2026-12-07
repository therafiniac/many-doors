import { $ } from './playground-ui.mjs';
import { challenges } from './challenges.mjs';
import { experienceId } from './page-data.mjs';
import { experienceScore, gameSummary, goalKey, readWins, recordGoal } from './game-progress.mjs';

const challengeGoals = challenges[experienceId] ?? [];
const goalSection = $('#challenge-panel');
const goalSelect = $('#challenge-select');
const goalStatus = $('#challenge-status');
const goalHint = $('#challenge-hint');
const goalNext = $('#challenge-next');
let challengeState;
const firstUnfinished = wins => challengeGoals.find(goal => !wins[goalKey(experienceId, goal.id)]);
const linkedGoal = new URLSearchParams(location.hash.slice(1)).get('challenge');
let challengeId = challengeGoals.find(goal => goal.id === linkedGoal)?.id ?? firstUnfinished(readWins())?.id ?? challengeGoals[0]?.id;

export function reportChallenge(state) {
  challengeState = state;
}

function refreshChallenge() {
  const wins = readWins();
  const { earned, total } = experienceScore(experienceId, wins);
  const { xp, level } = gameSummary(wins);
  $('#challenge-count').textContent = earned + ' of ' + total + ' complete';
  $('#challenge-xp').textContent = 'Level ' + level + ' · ' + xp + ' XP';
  for (const [index, goal] of challengeGoals.entries()) {
    goalSelect.options[index].textContent = goal.title + (wins[goalKey(experienceId, goal.id)] ? ' · Complete' : ' · ' + goal.xp + ' XP');
  }
  goalSelect.value = challengeId;
  const goal = challengeGoals.find(entry => entry.id === challengeId);
  goalNext.hidden = !wins[goalKey(experienceId, goal.id)] || !firstUnfinished(wins);
  $('#challenge-task').textContent = goal.task;
  goalHint.textContent = goal.hint;
  goalHint.hidden = true;
  $('#challenge-show-hint').setAttribute('aria-expanded', 'false');
}

if (challengeGoals.length) {
  goalSection.hidden = false;
  for (const goal of challengeGoals) {
    const option = document.createElement('option');
    option.value = goal.id;
    goalSelect.append(option);
  }
  refreshChallenge();
  if (linkedGoal === challengeId) goalSection.scrollIntoView();
  goalSelect.addEventListener('change', () => {
    challengeId = goalSelect.value;
    goalStatus.textContent = '';
    refreshChallenge();
  });
  goalNext.addEventListener('click', () => {
    challengeId = firstUnfinished(readWins())?.id ?? challengeId;
    goalStatus.textContent = '';
    refreshChallenge();
    goalSelect.focus();
  });
  $('#challenge-show-hint').addEventListener('click', event => {
    goalHint.hidden = !goalHint.hidden;
    event.currentTarget.setAttribute('aria-expanded', String(!goalHint.hidden));
  });
  $('#challenge-check').addEventListener('click', () => {
    const goal = challengeGoals.find(entry => entry.id === challengeId);
    if (!challengeState || !goal.passes(challengeState)) {
      goalStatus.textContent = 'Keep going. Check the goal or try a hint.';
      return;
    }
    const firstWin = recordGoal(experienceId, goal.id);
    refreshChallenge();
    goalStatus.textContent = firstWin ? 'Challenge complete. +' + goal.xp + ' XP!' : 'Challenge complete. You already earned the XP for this one.';
  });
  window.addEventListener('pageshow', refreshChallenge);
}
