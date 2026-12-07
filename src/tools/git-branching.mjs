import { $ } from '../app/playground-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const gitMaximum = 12;
let repository;
const gitUndo = [];

function trackGitStep() {
  gitUndo.push(structuredClone(repository));
  if (gitUndo.length > 24) gitUndo.shift();
}

function resetRepository() {
  repository = { current: 'main', fastForward: false, mergeCommit: false, tips: { main: 0, feature: null }, commits: [{ parents: [], lane: 'main' }] };
}
function gitName(index) {
  return String.fromCharCode(65 + index);
}
function isAncestor(ancestor, index) {
  return ancestor === index || repository.commits[index].parents.some(parent => isAncestor(ancestor, parent));
}
function addCommit(parents) {
  const index = repository.commits.length;
  repository.commits.push({ parents, lane: repository.current });
  repository.tips[repository.current] = index;
  return gitName(index);
}
function gitGraph() {
  const point = index => [30 + index * 54, repository.commits[index].lane === 'main' ? 32 : 77];
  const lines = repository.commits.flatMap(({ parents }, index) => parents.map(parent => {
    const [startX, startY] = point(parent);
    const [endX, endY] = point(index);
    const bend = (startX + endX) / 2;
    return `<path d="M ${startX} ${startY} C ${bend} ${startY}, ${bend} ${endY}, ${endX} ${endY}" stroke="#a9a4df" stroke-width="2" fill="none"/>`;
  }));
  const circles = repository.commits.map(({ lane }, index) => {
    const [x, y] = point(index);
    return `<circle cx="${x}" cy="${y}" r="13" fill="#222849" stroke="${lane === 'main' ? '#edf89b' : '#c8baff'}" stroke-width="2"/><text x="${x}" y="${y + 4}" text-anchor="middle">${gitName(index)}</text>`;
  });
  const width = Math.max(280, 58 + (repository.commits.length - 1) * 54);
  return `<svg width="${width}" height="115" viewBox="0 0 ${width} 115">${lines.join('')}${circles.join('')}</svg>`;
}
function updateGit(message) {
  const { current, commits, tips, fastForward, mergeCommit } = repository;
  reportChallenge({ fastForward, mergeCommit });
  $('#git-undo').disabled = gitUndo.length === 0;
  $('#git-main').setAttribute('aria-pressed', String(current === 'main'));
  $('#git-feature').setAttribute('aria-pressed', String(current === 'feature'));
  $('#git-feature').textContent = tips.feature === null ? 'Create feature' : 'Switch to feature';
  $('#git-commit').disabled = commits.length >= gitMaximum;
  $('#git-merge').disabled = tips.feature === null || current !== 'main';
  $('#git-status').textContent = message;
  $('#git-tips').textContent = 'Current branch: ' + current + ' · main: ' + gitName(tips.main) +
    (tips.feature === null ? '' : ' · feature: ' + gitName(tips.feature));
  const graph = $('#git-graph');
  graph.innerHTML = gitGraph();
  graph.scrollLeft = graph.scrollWidth;
  $('#git-history').innerHTML = commits.map(({ parents, lane }, index) =>
    `<li>${gitName(index)} on ${lane}${parents.length ? ' · parent' + (parents.length > 1 ? 's ' : ' ') + parents.map(gitName).join(' and ') : ' · first commit'}</li>`).join('');
}
$('#git-main').addEventListener('click', () => {
  if (repository.current !== 'main') trackGitStep();
  repository.current = 'main';
  updateGit('Now on main.');
});
$('#git-feature').addEventListener('click', () => {
  const creating = repository.tips.feature === null;
  if (repository.current !== 'feature') trackGitStep();
  if (creating) repository.tips.feature = repository.tips.main;
  repository.current = 'feature';
  updateGit(creating ? 'Created feature at ' + gitName(repository.tips.feature) + ' and switched to it.' : 'Now on feature.');
});
$('#git-commit').addEventListener('click', () => {
  trackGitStep();
  const commit = addCommit([repository.tips[repository.current]]);
  updateGit('Created commit ' + commit + ' on ' + repository.current + '.' +
    (repository.commits.length === gitMaximum ? ' Reset to try another history.' : ''));
});
$('#git-merge').addEventListener('click', () => {
  const { main, feature } = repository.tips;
  if (isAncestor(feature, main)) {
    updateGit('Already up to date. Main contains the feature history.');
  } else if (isAncestor(main, feature)) {
    trackGitStep();
    repository.fastForward = true;
    repository.tips.main = feature;
    updateGit('Fast-forward. Main moved to ' + gitName(feature) + ' without creating a commit.');
  } else if (repository.commits.length < gitMaximum) {
    trackGitStep();
    repository.mergeCommit = true;
    const commit = addCommit([main, feature]);
    updateGit('Merge commit ' + commit + ' joins both histories.');
  } else {
    updateGit('Reset to try another branch history.');
  }
});
$('#git-undo').addEventListener('click', () => {
  if (!gitUndo.length) return;
  repository = gitUndo.pop();
  updateGit('Undid the last change.');
});
$('#git-reset').addEventListener('click', () => {
  gitUndo.length = 0;
  resetRepository();
  updateGit('The repository is back to its first commit.');
});
resetRepository();
updateGit('Create a feature branch to start.');
