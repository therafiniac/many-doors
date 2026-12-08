import { escape } from '../lib/html.mjs';
import { course } from './active-course.mjs';
import { experienceId } from './page-data.mjs';
import { challenges } from './challenges.mjs';
import { gameSummary, goalKey, readWins, recordGoal } from './game-progress.mjs';
import { javascriptDemos, javascriptSimulation, refreshJavascriptDemo } from './javascript-simulations.mjs';
import { mountJavascriptTrace } from './javascript-trace-ui.mjs';
import { javascriptTraces, runtimeExercises } from '../lib/javascript-traces.mjs';
import {
  byMission, byQuestion, dueQuestions, examModes, loadProgress, optionsFor,
  record, saveProgress, startTest, submitTest,
} from './study.mjs';

const { guide, questions, domains, missions } = course;
const challengeGoals = challenges[experienceId] ?? [];

const paths = {
  overview: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  book: '<path d="M4 4h6a2 2 0 0 1 2 2v14a3 3 0 0 0-3-3H4zM20 4h-6a2 2 0 0 0-2 2v14a3 3 0 0 1 3-3h5z"/>',
  review: '<path d="M3 11a9 9 0 1 1 2 7m-2-7V5m0 6h6m3-4v5l3 2"/>',
  exam: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6m-6 4h6m-6 4h4"/>',
  cloud: '<path d="M7 18a4 4 0 0 1-.7-7.9 6 6 0 0 1 11.5 1.1A3.5 3.5 0 0 1 17 18z"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  shield: '<path d="m12 3 8 3v6c0 4-4 7-8 9-4-2-8-5-8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  play: '<path d="m9 5 11 7-11 7z"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  link: '<path d="M13 5h6v6m0-6-8 8m6 0v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h5"/>',
  flask: '<path d="M9 3h6m-5 0v7l-5 8a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-8V3M8 15h8"/>',
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
const ui = document.querySelector('#shell');
const progress = loadProgress();
let persistenceAvailable = true;
let view = {};
let previousRoute = '';
const route = () => location.hash.slice(1) || 'overview';
const percent = (part, total) => total ? Math.round(100 * part / total) : 0;
const domainOf = item => domains.find(domain => domain.id === item.domain);
const itemCount = mode => examModes[mode].counts.reduce((total, count) => total + count, 0);
const score = () => questions.filter(question => progress.practice[question.id]?.learned).length;
const completed = () => missions.filter(mission => progress.completed[mission.id]).length;
const nextMission = () => missions.find(mission => !progress.completed[mission.id]);
const button = (label, action, extra = '', style = 'primary') => `<button type="button" class="button ${style}" data-action="${action}" ${extra}>${label}</button>`;
const link = (label, destination, style = 'secondary') => `<a class="button ${style}" href="#${destination}">${label}</a>`;
const pill = label => `<span class="pill">${label}</span>`;
const bar = (value, label) => `<div class="bar" role="progressbar" aria-label="${escape(label)}" aria-valuenow="${value}" aria-valuemin="0" aria-valuemax="100"><span style="width:${value}%"></span></div>`;

function persist() {
  persistenceAvailable = saveProgress(progress);
}

function shell(content, active, label) {
  const nav = [
    ['overview', 'overview', 'Overview'],
    ['syllabus', 'book', 'Learning path'],
    ['review', 'review', 'Review'],
    ['assessments', 'exam', 'Assessments'],
  ];
  const due = dueQuestions(progress).length;
  return `<aside class="sidebar">
    <a href="#overview" class="brand" aria-label="${escape(course.title)} overview"><span class="brand-icon">${icon('book')}</span><span>${escape(course.label)}<small>Course overview</small></span></a>
    <nav aria-label="Study workspace"><div class="nav-label">WORKSPACE</div>
    ${nav.map(([href, symbol, name]) => `<a href="#${href}" ${href === active ? 'aria-current="page"' : ''}>${icon(symbol)}<span>${name}</span>${href === 'review' && due ? `<small>${due}</small>` : ''}</a>`).join('')}
    </nav>
    <div class="side-footer"><div class="guide-icon">${icon('book')}</div><div><a href="${guide}" target="_blank" rel="noopener">${course.namedGuide} ${icon('link')}</a><small>Course reference</small></div></div>
  </aside>
  <div class="workspace"><header class="topbar"><div class="crumb"><span>Workspace</span>${icon('chevron')}<strong>${escape(label)}</strong></div><span class="exam-badge">${escape(course.label)}</span></header>
  <main id="content" tabindex="-1">${persistenceAvailable ? '' : '<p class="notice" role="status">Browser storage is unavailable. Progress will last until this page closes.</p>'}${content}</main></div>`;
}

function showCourseRewards() {
  const state = { completed: completed(), total: missions.length };
  for (const goal of challengeGoals) {
    if (goal.passes(state)) recordGoal(experienceId, goal.id);
  }
}

function courseRewards() {
  const wins = readWins();
  return `<section class="panel course-rewards"><h2>Course challenges</h2><ul>${challengeGoals.map(goal =>
    `<li><strong>${goal.title}</strong><span>${wins[goalKey(experienceId, goal.id)] ? 'Complete · ' : ''}${goal.xp} XP</span><p>${goal.task}</p></li>`).join('')}</ul>
    <a class="text-link" href="../../progress.html">View platform progress</a></section>`;
}

function dashboard() {
  const due = dueQuestions(progress).length;
  const next = nextMission();
  const handled = score();
  const end = progress.latest;
  const latest = end && percent(end.results.filter(item => item.correct).length, end.results.length);
  const learningLabel = next
    ? completed() || progress.runs[next.id]?.started ? 'Continue learning' : 'Start learning'
    : 'Review skills';
  const metric = (symbol, title, value, caption, tone) => `<article class="metric"><span class="square ${tone}">${icon(symbol)}</span><div><div class="muted">${title}</div><div class="metric-value">${value}</div><div class="metric-note">${caption}</div></div></article>`;
  return `<section class="hero" aria-labelledby="hero-title">
    <div class="hero-copy"><div class="eyebrow"><span></span> ${course.eyebrow}</div>
    <h1 id="hero-title">${course.headline[0]}<br>${course.headline[1]}<span>.</span></h1>
    <p>${course.summary}</p>
    <div class="actions">${link(icon('play') + learningLabel, next ? 'lesson/' + next.id : 'review', 'primary')}${link(icon('target') + examModes.diagnostic.title, 'diagnostic', 'hero-secondary')}</div>
    ${next ? `<p class="hero-next">Next mission <strong>${escape(next.title)}</strong></p>` : ''}
    </div>
    <div class="hero-art" aria-hidden="true">
      <div class="art-orbit orbit-outer"></div><div class="art-orbit orbit-inner"></div><div class="orbit-dot dot-one"></div><div class="orbit-dot dot-two"></div><div class="orbit-dot dot-three"></div>
      <div class="art-node node-cloud">${icon('cloud')}</div><div class="art-node node-layers">${icon('layers')}</div><div class="art-node node-shield">${icon('shield')}</div>
      <div class="art-core"><div>${icon(domains[0]?.icon ?? 'book')}</div></div><div class="art-dot-grid"></div>
    </div>
  </section>
  <section class="metrics joined-grid" aria-label="Study progress">
    ${metric('target', course.skillLabel, percent(handled, questions.length) + '%', handled + ' of ' + questions.length + ' skills answered correctly', 'cyan')}
    ${metric('book', 'Missions complete', completed() + '<span> / ' + missions.length + '</span>', 'Across ' + domains.length + ' ' + course.domainLabel, 'purple')}
    ${metric('review', 'Review due', due, due ? 'Skills ready for a refresher' : 'Answered skills will appear here', 'green')}
    ${metric('exam', 'Latest test score', end ? latest + '%' : '—', end ? examModes[end.mode].title : 'Take a quick check to get started', 'amber')}
  </section>
  <section class="section-block"><div class="section-head"><div><h2>Learning path</h2><p>Work through all ${domains.length} ${course.domainLabel}.</p></div><a class="text-link" href="#syllabus">View syllabus ${icon('chevron')}</a></div>
  <div class="domains joined-grid${domains.length === 4 ? ' domains-four' : ''}">${domains.map(domainCard).join('')}</div></section>
  ${course.id === 'javascript' ? javascriptLabSection() : ''}
  <section class="section-block"><div class="section-head"><div><h2>Practice and assessments</h2><p>Check your understanding and revisit weaker areas.</p></div></div><div class="test-grid joined-grid">${testCards()}</div></section>
  ${challengeGoals.length ? courseRewards() : ''}`;
}

function javascriptLabSection() {
  return `<section class="section-block panel" aria-labelledby="javascript-labs">
    <h2 id="javascript-labs">Visual JavaScript labs</h2>
    <p>Predict the output, step through the code, and compare a variation in the guided mission.</p>
    ${link('Open How JavaScript Runs', 'lesson/how-javascript-runs')}
    <div class="course-traces">${Object.entries(javascriptTraces).map(([id, lab]) => `
      <details>
        <summary>${escape(lab.title)}</summary>
        <div data-js-trace="${id}"></div>
      </details>`).join('')}</div>
  </section>`;
}

function runtimeExerciseSection() {
  return `<section class="panel mission-exercises" aria-labelledby="runtime-exercises-title">
    <h2 id="runtime-exercises-title">Guided exercises</h2>
    <p>In each exercise, check your prediction before stepping through the original. Then try the variation and compare what changed.</p>
    <div class="course-traces">${Object.entries(runtimeExercises).map(([id, exercise], index) => `
      <details name="runtime-exercises" ${index === 0 ? 'open' : ''}>
        <summary>${index + 1}. ${escape(exercise.title)}</summary>
        <div data-js-trace="${id}"></div>
      </details>`).join('')}</div>
  </section>`;
}

function domainCard(domain) {
  const lessons = missions.filter(mission => mission.domain === domain.id);
  const done = lessons.filter(mission => progress.completed[mission.id]).length;
  return `<a class="domain-card ${domain.id}" href="#syllabus/${domain.id}" aria-label="Explore ${escape(domain.title)}"><div class="card-top"><div class="square">${icon(domain.icon)}</div>${domain.weight ? pill(domain.weight + ' of exam') : ''}</div>
    <h3>${domain.title}</h3><p>${domain.description}</p>
    <div class="card-progress"><span>${done} of ${lessons.length} missions completed</span><span>${percent(done, lessons.length)}%</span></div>${bar(percent(done, lessons.length), domain.title + ' progress')}
    <span class="text-link">Explore domain ${icon('chevron')}</span></a>`;
}

function testCards() {
  return Object.entries(examModes).map(([mode, config]) => {
    const action = progress.test?.mode === mode ? 'Resume assessment' : 'Open assessment';
    return `
      <a class="domain-card test-card" href="#${mode}" aria-label="${action} · ${escape(config.title)}">
        <div class="square ${config.minutes ? 'purple' : 'cyan'}">${icon(config.minutes ? 'clock' : 'target')}</div>
        <div><h3>${config.title}</h3><p>${itemCount(mode)} questions · ${config.minutes ? config.minutes + ' minutes' : 'Untimed'}</p>
        <span class="button secondary">${action}</span></div>
      </a>`;
  }).join('');
}

function heading(title, description, symbol) {
  return `<header class="page-intro page-heading"><div class="page-intro-title">${symbol ? `<span class="square cyan">${icon(symbol)}</span>` : ''}<h1>${title}</h1></div><div class="page-intro-side"><p>${description}</p></div></header>`;
}

function syllabus(initial) {
  const filter = initial || '';
  const visible = domains.filter(domain => !filter || domain.id === filter);
  return `${heading('Learning path', 'Follow the missions in order or jump to any skill you want to practice.', 'book')}
   <nav class="filter-row" aria-label="Filter by topic">
   ${[{ id: '', title: 'All domains' }, ...domains].map(domain => `<a class="filter ${filter === domain.id ? 'active' : ''}" href="#syllabus${domain.id ? '/' + domain.id : ''}" ${filter === domain.id ? 'aria-current="page"' : ''}>${domain.title}</a>`).join('')}</nav>
   ${visible.map(domain => `<section class="syllabus-group ${domain.id}"><h2>${icon(domain.icon)} ${domain.title} ${domain.weight ? pill(domain.weight + ' of exam') : ''}</h2>
     ${missions.filter(mission => mission.domain === domain.id).map(mission => `<details class="syllabus-item">
       <summary><span class="list-icon ${progress.completed[mission.id] ? 'done' : ''}">${icon(progress.completed[mission.id] ? 'check' : 'book')}</span><span><strong>${mission.title}</strong><small>${mission.objectives.filter(item => progress.practice[item.id]?.learned).length} of ${mission.objectives.length} skills practiced successfully</small></span>${icon('chevron')}</summary>
       <div class="objective-list"><ul>${mission.objectives.map(item => `<li>${icon(progress.practice[item.id]?.learned ? 'check' : 'target')}${item.title}</li>`).join('')}</ul>${link(progress.completed[mission.id] ? 'Revisit mission' : 'Open mission', 'lesson/' + mission.id, 'primary')}</div>
     </details>`).join('')}</section>`).join('')}`;
}

const responsibility = {
  IaaS: ['You', 'You', 'Microsoft', 'Microsoft', 'You'],
  PaaS: ['You', 'Microsoft', 'Microsoft', 'Microsoft', 'You'],
  SaaS: ['Microsoft', 'Microsoft', 'Microsoft', 'Microsoft', 'You'],
};
function simulation(type) {
  if (type === 'js-runtime') return runtimeExerciseSection();
  if (type?.startsWith('js-')) return javascriptSimulation(type, view);
  if (type === 'responsibility') {
    const mode = view.model || 'IaaS';
    return `<section class="panel sandbox"><h2>Shared responsibility simulator</h2><p>Select a service model to see who manages each layer in this simplified example.</p><div class="filter-row">${Object.keys(responsibility).map(value => `<button type="button" class="filter ${mode === value ? 'active' : ''}" aria-pressed="${mode === value}" data-action="model" data-value="${value}">${value}</button>`).join('')}</div>
      <dl class="layers-table">${['Application operation', 'Guest operating system', 'Physical hosts', 'Datacenter facilities', 'Your data and access'].map((layer, index) => `<div><dt>${layer}</dt><dd class="${responsibility[mode][index] === 'You' ? 'customer' : 'provider'}">${responsibility[mode][index]}</dd></div>`).join('')}</dl></section>`;
  }
  if (type === 'availability') {
    const outage = view.outage;
    const multi = Boolean(view.multi);
    return `<section class="panel sandbox"><h2>Availability zone simulator</h2><p>Place two instances, then simulate a Zone 1 outage. Assume a traffic router sends requests to healthy instances.</p><div class="filter-row">
      <button class="filter ${!multi ? 'active' : ''}" aria-pressed="${!multi}" data-action="placement" data-value="single">Single zone</button><button class="filter ${multi ? 'active' : ''}" aria-pressed="${multi}" data-action="placement" data-value="multi">Two zones</button></div>
      <div class="zones"><div><strong>Zone 1</strong><span>${outage ? 'Offline' : 'Online'} · ${multi ? '1 instance' : '2 instances'}</span></div><div><strong>Zone 2</strong><span>Online · ${multi ? '1 instance' : '0 instances'}</span></div></div>
      <div class="actions">${button(outage ? 'Restore Zone 1' : 'Simulate outage', 'outage', '', 'secondary')}<strong class="${outage && !multi ? 'bad-text' : 'good-text'}">Store ${outage && !multi ? 'unavailable' : 'available'}</strong></div></section>`;
  }
  if (type === 'cost') {
    const hours = view.hours ?? 100;
    const instances = view.instances ?? 1;
    return `<section class="panel sandbox"><h2>Usage and cost simulator</h2><p>Adjust a fictional workload. This exercise assumes a compute rate of $0.10 per instance-hour. Real bills can include additional charges.</p>
      <div class="cost-fields"><label>Monthly hours per instance<input type="number" inputmode="numeric" min="0" max="744" value="${hours}" data-cost="hours"></label><label>Instances<input type="number" inputmode="numeric" min="1" max="20" value="${instances}" data-cost="instances"></label></div>
      <p class="estimate">Illustrative compute cost <output data-estimate>${(hours * instances * .1).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</output></p></section>`;
  }
  return '';
}

function lesson(mission) {
  const domain = domainOf(mission);
  const items = mission.objectives;
  const globalIndex = missions.indexOf(mission);
  progress.runs[mission.id] ??= { index: 0, answers: {}, orders: {}, started: false };
  const run = progress.runs[mission.id];
  const next = missions[globalIndex + 1];
  const isComplete = Boolean(progress.completed[mission.id]);
  const fullWidth = mission.simulation === 'js-runtime';
  return `<a href="#syllabus/${domain.id}" class="text-link back-link">${icon('book')} Learning path</a>
    ${heading(mission.title, mission.scenario, domain.icon)}
    <div class="lesson-meta">${pill(domain.title)} ${pill('Mission ' + (globalIndex + 1) + ' of ' + missions.length)} ${isComplete ? '<span class="pill done">Completed</span>' : ''}</div>
    <div class="lesson-layout${fullWidth ? ' lesson-layout-wide' : ''}"><div class="lesson-main">
    <section class="panel task"><h2>Your task</h2><p>${mission.task}</p></section>
    <section class="panel"><h2>Learn the concepts</h2><div class="concepts">${items.map((item, index) => `<details ${index === 0 ? 'open' : ''}><summary>${item.title} ${icon('chevron')}</summary><p>${item.explanation}</p></details>`).join('')}</div></section>
    ${simulation(mission.simulation)}
    <section class="panel practice" id="mission-practice"><h2>Mission practice</h2>
    ${!run.started ? `<p>Answer ${items.length} questions and get immediate feedback.</p>${button('Start mission practice', 'start-lesson')}` :
        run.index === items.length ? `<p role="status"><strong>Mission complete.</strong> You answered ${Object.values(run.answers).filter(answer => answer === 0).length} of ${items.length} questions correctly.</p><div class="actions">${next ? link('Next mission', 'lesson/' + next.id, 'primary') : link('Open assessments', 'assessments', 'primary')}${button('Practice again', 'retry-lesson', '', 'secondary')}</div>` :
        lessonQuestion(items[run.index], run, items.length)}
    </section></div>
    ${fullWidth ? '' : `<aside class="panel lesson-aside"><h2>In this mission</h2><ul>${items.map(item => `<li>${icon(progress.practice[item.id]?.learned ? 'check' : 'target')}${item.title}</li>`).join('')}</ul><a class="text-link" href="${guide}" target="_blank" rel="noopener">Course reference ${icon('link')}</a></aside>`}</div>`;
}

function lessonQuestion(objective, run, total) {
  const question = byQuestion.get(objective.id);
  const answer = run.answers[question.id];
  run.orders[question.id] ??= optionsFor(question);
  return `<div class="question-count">Question ${run.index + 1} of ${total}</div>${questionMarkup(question, run.orders[question.id], answer, answer !== undefined, 'lesson-answer')}
    ${answer === undefined ? '' : `<div class="question-actions">${button(run.index === total - 1 ? 'Finish mission' : 'Next question', 'lesson-next')}</div>`}`;
}

function questionMarkup(question, order, answer, reveal, action) {
  return `<h3 class="question-title" tabindex="-1">${escape(question.prompt)}</h3><div class="options">
    ${order.map((option, index) => {
      const css = reveal && option === 0 ? 'right' : reveal && option === answer ? 'wrong' : option === answer ? 'selected' : '';
      return `<button type="button" class="option ${css}" data-action="${action}" data-value="${option}" aria-pressed="${option === answer}" ${reveal ? 'disabled' : ''}><span>${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[index]}</span>${escape(question.options[option])}${reveal && (option === 0 || option === answer) ? icon(option === 0 ? 'check' : 'close') : ''}</button>`;
    }).join('')}</div>
    ${reveal ? `<div class="feedback ${answer === 0 ? 'good' : 'retry'}" tabindex="-1"><strong>${answer === 0 ? 'Correct' : answer == null ? 'Unanswered' : 'Review this skill'}</strong><p>${escape(question.explanation)}</p></div>` : ''}`;
}

function review() {
  const due = dueQuestions(progress);
  if (view.review && (!byQuestion.has(view.review.id))) view.review = null;
  const current = view.review ? byQuestion.get(view.review.id) : null;
  return `${heading('Skill review', 'Revisit missed questions and keep learned skills fresh with spaced practice.', 'review')}
  ${current ? `<section class="panel assessment-panel">
    <div class="question-count">${domainOf(current).title} · ${escape(current.title)}</div>
    ${questionMarkup(current, view.review.order, view.review.answer, view.review.answer !== undefined, 'review-answer')}
    ${view.review.answer === undefined ? '' : `<div class="question-actions">${button(due.length ? 'Continue review' : 'Finish review', 'review-next')}</div>`}
  </section>` : due.length ?
  `<section class="panel assessment-panel"><h2>${due.length} skill${due.length === 1 ? '' : 's'} to review</h2><div class="review-list">${due.map(item => `<div>${icon('target')} <span>${escape(item.title)}</span> <small>${domainOf(item).title}</small></div>`).join('')}</div>${button('Start review', 'review-next')}</section>` :
  `<section class="panel assessment-panel"><h2>You’re caught up</h2><p>Missed skills appear here as soon as you answer. Correctly answered skills return when their review is due.</p>${link('Explore the learning path', 'syllabus', 'primary')}</section>`}`;
}

function assessments() {
  return `${heading('Assessments', 'Find your starting point or practice answering questions against the clock.', 'exam')}
     <div class="test-grid joined-grid">${testCards()}</div>
     ${progress.latest ? `<section class="panel assessment-panel latest"><h2>Latest result</h2><p>${examModes[progress.latest.mode].title} · ${progress.latest.results.filter(item => item.correct).length} of ${progress.latest.results.length} correct</p>${link('Review results', 'results')}</section>` : ''}`;
}

function testLanding(mode) {
  const config = examModes[mode];
  const other = progress.test;
  const text = mode === 'diagnostic'
    ? `Answer ${itemCount(mode)} questions and get a starting point for your study plan. Take as much time as you need.`
    : `Answer ${itemCount(mode)} questions in ${config.minutes} minutes. See your results and explanations after submission.`;
  return `${heading(config.title, text, mode === 'diagnostic' ? 'target' : 'clock')}
    <section class="panel assessment-panel"><h2>${other ? 'Assessment already in progress' : 'Ready to begin?'}</h2>
    ${other ? `<p>Your ${examModes[other.mode].title.toLowerCase()} is still active. Finish it to start another assessment.</p>${link('Resume assessment', other.mode, 'primary')}` : button('Begin assessment', 'start-test', `data-mode="${mode}"`)}</section>`;
}

function testScreen(test) {
  const item = test.items[test.index];
  const question = byQuestion.get(item.id);
  const total = test.items.length;
  const answered = Object.keys(test.answers).length;
  const config = examModes[test.mode];
  return `${heading(config.title, 'Choose one answer for each question. You can change answers before submitting.', 'exam')}
    <section class="panel assessment-panel">
    <div class="test-status"><span>Question ${test.index + 1} of ${total} · ${answered} answered</span>${test.deadline ? `<span class="timer">${icon('clock')} <span id="timer">${timeLeft(test.deadline)}</span></span>` : ''}</div>
    ${bar(percent(answered, total), 'Assessment progress')}
    ${questionMarkup(question, item.options, test.answers[item.id], false, 'test-answer')}
    <div class="test-nav" aria-label="Jump to a question">${test.items.map((entry, index) => `<button type="button" class="jump ${index === test.index ? 'current' : ''} ${Object.hasOwn(test.answers, entry.id) ? 'answered' : ''}" aria-label="Question ${index + 1}${Object.hasOwn(test.answers, entry.id) ? ', answered' : ''}" ${index === test.index ? 'aria-current="step"' : ''} data-action="jump" data-value="${index}">${index + 1}</button>`).join('')}</div>
    <div class="question-actions test-actions">${button('Previous', 'jump', `data-value="${test.index - 1}" ${test.index === 0 ? 'disabled' : ''}`, 'secondary')}
    ${test.index < total - 1 ? button('Next question', 'jump', `data-value="${test.index + 1}"`, 'secondary') : ''}
    ${button('Submit assessment', 'request-submit')}</div>
    ${view.confirm ? `<div class="feedback retry confirmation" tabindex="-1"><strong>Submit your answers?</strong><p>${total - answered} unanswered questions will be scored as incorrect.</p><div class="actions">${button('Submit now', 'submit-test')}${button('Keep practicing', 'cancel-submit', '', 'secondary')}</div></div>` : ''}
    </section>`;
}

function results() {
  const latest = progress.latest;
  if (!latest) return assessments();
  const correct = latest.results.filter(item => item.correct).length;
  const wrong = latest.results.filter(item => !item.correct);
  return `${heading('Assessment results', examModes[latest.mode].title + ' · ' + correct + ' of ' + latest.results.length + ' correct', 'target')}
    <section class="panel assessment-panel"><div class="result-score">${percent(correct, latest.results.length)}%</div><h2>${course.id === 'az-900' ? 'Score by exam domain' : 'Score by topic'}</h2>
    <div class="domain-scores">${latest.stats.map(stat => `<div><strong>${domains.find(domain => domain.id === stat.id).title}</strong><span>${stat.correct} / ${stat.total}</span>${bar(percent(stat.correct, stat.total), domains.find(domain => domain.id === stat.id).title)}</div>`).join('')}</div>
    <div class="actions">${link('Open skill review', 'review', 'primary')}${link('All assessments', 'assessments')}</div></section>
    ${wrong.length ? `<section class="panel assessment-panel latest"><h2>Questions to revisit</h2><div class="concepts">${wrong.map(item => {
      const question = byQuestion.get(item.id);
      return `<details><summary>${escape(question.prompt)} ${icon('chevron')}</summary><p>Your answer: ${item.answer === null ? 'Unanswered' : escape(question.options[item.answer])}<br><strong>Correct answer: ${escape(question.options[0])}</strong></p><p>${escape(question.explanation)}</p><p><a class="text-link" href="#lesson/${question.mission}">Open lesson ${icon('chevron')}</a></p></details>`;
    }).join('')}</div></section>` : ''}`;
}

function show(focus) {
  showCourseRewards();
  const current = route();
  const changed = current !== previousRoute;
  const openConcepts = changed ? [] : [...ui.querySelectorAll('.lesson-main .concepts details')].map(detail => detail.open);
  const activeExercises = changed ? null : ui.querySelector('.mission-exercises');
  const [page, parameter] = current.split('/');
  if (changed) view = {};
  let currentView;
  switch (page) {
    case 'syllabus':
      currentView = [syllabus(domains.some(domain => domain.id === parameter) ? parameter : ''), 'syllabus', 'Learning path'];
      break;
    case 'lesson': {
      const mission = byMission.get(parameter);
      currentView = mission ? [lesson(mission), 'syllabus', mission.title] : [syllabus(), 'syllabus', 'Learning path'];
      break;
    }
    case 'review':
      currentView = [review(), 'review', 'Review'];
      break;
    case 'assessments':
      currentView = [assessments(), 'assessments', 'Assessments'];
      break;
    case 'exam':
    case 'diagnostic':
      currentView = [progress.test?.mode === page ? testScreen(progress.test) : testLanding(page), 'assessments', examModes[page].title];
      break;
    case 'results':
      currentView = [results(), 'assessments', 'Assessment results'];
      break;
    default:
      currentView = [dashboard(), 'overview', 'Overview'];
  }
  ui.innerHTML = shell(...currentView);
  if (activeExercises) ui.querySelector('.mission-exercises').replaceWith(activeExercises);
  else {
    for (const trace of ui.querySelectorAll('[data-js-trace]')) {
      const exercise = trace.closest('.mission-exercises') ? runtimeExercises[trace.dataset.jsTrace] : undefined;
      mountJavascriptTrace(trace, { exercise });
    }
  }
  ui.querySelectorAll('.lesson-main .concepts details').forEach((detail, index) => {
    if (index < openConcepts.length) detail.open = openConcepts[index];
  });
  document.title = currentView[2] + ' | ' + course.title + ' | Many Doors';
  if (changed && previousRoute) window.scrollTo(0, 0);
  if (focus || (changed && previousRoute)) ui.querySelector(focus ?? 'main')?.focus({ preventScroll: true });
  previousRoute = current;
}

function timeLeft(deadline) {
  const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

function tick() {
  const test = progress.test;
  if (!test?.deadline) return;
  if (test.deadline <= Date.now()) {
    const viewingTest = route() === test.mode;
    finishTest(viewingTest);
    return;
  }
  const timer = ui.querySelector('#timer');
  if (timer) timer.textContent = timeLeft(test.deadline);
}

function finishTest(navigate = true) {
  if (!submitTest(progress)) return;
  persist();
  if (navigate) location.hash = 'results';
  else show();
}

document.addEventListener('click', event => {
  const skip = event.target.closest('.skip');
  if (skip) {
    event.preventDefault();
    ui.querySelector('main')?.focus();
    return;
  }
  const trigger = event.target.closest('button[data-action]');
  if (!trigger) return;
  const { action, value, mode } = trigger.dataset;
  const selection = Number(value);
  const mission = byMission.get(route().split('/')[1]);
  const run = mission && progress.runs[mission.id];
  switch (action) {
    case 'demo-choice':
      view.demoChoice = value;
      show(`[data-action="demo-choice"][data-value="${value}"]`);
      break;
    case 'model':
      view.model = value;
      show(`[data-action="model"][data-value="${value}"]`);
      break;
    case 'placement':
      view.multi = value === 'multi';
      show(`[data-action="placement"][data-value="${value}"]`);
      break;
    case 'outage':
      view.outage = !view.outage;
      show('[data-action="outage"]');
      break;
    case 'start-lesson':
    case 'retry-lesson':
      progress.runs[mission.id] = { index: 0, answers: {}, orders: {}, started: true };
      persist();
      show('.question-title');
      break;
    case 'lesson-answer': {
      const question = byQuestion.get(mission.objectives[run.index].id);
      if (Object.hasOwn(run.answers, question.id)) break;
      run.answers[question.id] = selection;
      record(progress, question, selection === 0);
      persist();
      show('.feedback');
      break;
    }
    case 'lesson-next':
      run.index++;
      if (run.index === mission.objectives.length) progress.completed[mission.id] = true;
      persist();
      show(run.index === mission.objectives.length ? '#mission-practice .button' : '.question-title');
      break;
    case 'review-next': {
      const next = dueQuestions(progress)[0];
      view.review = next ? { id: next.id, order: optionsFor(next) } : null;
      show(next ? '.question-title' : '.assessment-panel .button');
      break;
    }
    case 'review-answer':
      view.review.answer = selection;
      record(progress, byQuestion.get(view.review.id), selection === 0);
      persist();
      show('.feedback');
      break;
    case 'start-test':
      if (progress.test) break;
      progress.test = startTest(mode);
      persist();
      show('.question-title');
      break;
    case 'test-answer': {
      const test = progress.test;
      if (test.deadline && Date.now() >= test.deadline) {
        finishTest();
        break;
      }
      test.answers[test.items[test.index].id] = selection;
      view.confirm = false;
      persist();
      show(`[data-action="test-answer"][data-value="${selection}"]`);
      break;
    }
    case 'jump':
      if (selection < 0 || selection >= progress.test.items.length) break;
      progress.test.index = selection;
      view.confirm = false;
      persist();
      show('.question-title');
      break;
    case 'request-submit':
      if (Object.keys(progress.test.answers).length === progress.test.items.length) {
        finishTest();
      } else {
        view.confirm = true;
        show('.confirmation');
        ui.querySelector('.confirmation')?.scrollIntoView({ block: 'nearest' });
      }
      break;
    case 'cancel-submit':
      view.confirm = false;
      show('[data-action="request-submit"]');
      break;
    case 'submit-test':
      finishTest();
      break;
  }
});

document.addEventListener('input', event => {
  const demoInput = event.target.closest('[data-demo-input]');
  if (demoInput) {
    const mission = byMission.get(route().split('/')[1]);
    refreshJavascriptDemo(mission.simulation, view, demoInput, ui);
    return;
  }
  const input = event.target.closest('[data-cost]');
  if (!input) return;
  const value = Math.max(Number(input.min), Math.min(Number(input.max), Math.floor(input.valueAsNumber || 0)));
  view[input.dataset.cost] = value;
  ui.querySelector('[data-estimate]').value = ((view.hours ?? 100) * (view.instances ?? 1) * .1).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
});

document.addEventListener('change', event => {
  const demoInput = event.target.closest('[data-demo-input]');
  if (demoInput) {
    const mission = byMission.get(route().split('/')[1]);
    demoInput.value = view.demoValue ?? javascriptDemos[mission.simulation].input.value;
    return;
  }
  const input = event.target.closest('[data-cost]');
  if (input) input.value = view[input.dataset.cost];
});

window.addEventListener('hashchange', () => show());
tick();
show();
setInterval(tick, 1000);
