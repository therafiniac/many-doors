import { course } from './active-course.mjs';

const { domains, missions, questionBank } = course;

export const byQuestion = new Map(questionBank.map(question => [question.id, question]));
export const byMission = new Map(missions.map(mission => [mission.id, mission]));
export const examModes = course.assessments;

const key = course.id === 'az-900' ? 'az900-mission-lab:v1' : 'many-doors:' + course.id + ':v1';
const day = 86_400_000;
const intervals = [1, 3, 7, 14, 30];
const fresh = () => ({ completed: {}, runs: {}, practice: {}, test: null, latest: null });

export function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return saved && typeof saved === 'object' ? { ...fresh(), ...saved } : fresh();
  } catch {
    return fresh();
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(key, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

export function shuffle(items, random = Math.random) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

export function optionsFor(question) {
  return shuffle(question.options.map((_, index) => index));
}

export function startTest(mode, now = Date.now()) {
  const { counts, minutes } = examModes[mode];
  const selections = domains.flatMap((domain, index) => {
    const candidates = shuffle(questionBank.filter(question => question.domain === domain.id));
    const unique = [...new Map(candidates.reverse().map(question => [question.objectiveId, question])).values()];
    const byLesson = new Map(shuffle(unique).map(question => [question.mission, question]));
    const first = shuffle([...byLesson.values()]).slice(0, counts[index]);
    const used = new Set(first.map(question => question.objectiveId));
    return [...first, ...shuffle(unique.filter(question => !used.has(question.objectiveId)))].slice(0, counts[index]);
  });
  return {
    mode, deadline: minutes ? now + minutes * 60_000 : null, index: 0, answers: {},
    items: shuffle(selections).map(question => ({ id: question.id, options: optionsFor(question) })),
  };
}

export function record(progress, question, correct, now = Date.now()) {
  const prior = progress.practice[question.objectiveId];
  const tries = (prior?.tries ?? 0) + 1;
  const streak = correct ? (prior?.streak ?? 0) + 1 : 0;
  const gap = intervals[Math.min(streak - 1, intervals.length - 1)] ?? 0;
  progress.practice[question.objectiveId] = {
    tries, streak, learned: correct || Boolean(prior?.learned), due: now + gap * day, last: question.id,
  };
}

export function dueQuestions(progress, now = Date.now()) {
  return Object.entries(progress.practice)
    .filter(([, entry]) => entry.due <= now)
    .sort(([, first], [, second]) => first.due - second.due)
    .map(([id, entry]) => questionBank.find(question => question.objectiveId === id && question.id !== entry.last) ?? byQuestion.get(id))
    .filter(Boolean);
}

export function submitTest(progress, now = Date.now()) {
  const test = progress.test;
  if (!test) return null;
  const results = test.items.map(item => {
    const question = byQuestion.get(item.id);
    const answer = test.answers[item.id] ?? null;
    const correct = answer === 0;
    record(progress, question, correct, now);
    return { id: item.id, answer, correct };
  });
  const stats = domains.map(domain => {
    const entries = results.filter(item => byQuestion.get(item.id).domain === domain.id);
    return { id: domain.id, total: entries.length, correct: entries.filter(item => item.correct).length };
  }).filter(stat => stat.total);
  progress.latest = { mode: test.mode, results, stats, date: now };
  progress.test = null;
  return progress.latest;
}
