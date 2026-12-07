import { access, cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { brand, catalog, catalogFamilies } from './src/catalog.mjs';
import { art } from './src/catalog-art.mjs';
import { experienceHref, groupExperiences } from './src/catalog-routing.mjs';
import { challenges } from './src/tools/challenges.mjs';
import { collections } from './src/collections.mjs';

const readSource = file => readFile(new URL('./src/' + file, import.meta.url), 'utf8');
const fromRoot = file => new URL('./' + file, import.meta.url);
const astroPilot = process.argv.includes('--astro-pilot');
const siteOutput = fromRoot(astroPilot ? '.astro-pilot-static/' : 'dist/');
const siteFile = file => new URL(file, siteOutput);
if (astroPilot) await rm(siteOutput, { recursive: true, force: true });

async function writePilotScript(name, source) {
  const target = fromRoot('src/pilot-generated/' + name + '.mjs');
  await mkdir(new URL('.', target), { recursive: true });
  await writeFile(target, source);
}
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const escape = value => String(value).replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

function requireValid(condition, message) {
  if (!condition) throw new Error(message);
}

function unique(items, label) {
  const ids = items.map(item => item.id);
  requireValid(ids.every(id => typeof id === 'string' && slug.test(id)) && new Set(ids).size === ids.length, 'Invalid or duplicate ' + label + ' ID');
  return new Set(ids);
}

function validateCourse(course, entry) {
  requireValid(course.id === entry.id && course.title === entry.title, 'Course and catalog entry differ: ' + entry.id);
  const domainIds = unique(course.domains, 'domain');
  const missionIds = unique(course.missions, 'mission');
  const objectiveIds = unique(course.questions, 'objective');
  const missionById = new Map(course.missions.map(mission => [mission.id, mission]));
  unique(course.questionBank, 'question');
  for (const mission of course.missions) {
    requireValid(domainIds.has(mission.domain) && mission.objectives.length, 'Invalid mission: ' + mission.id);
  }
  for (const question of course.questionBank) {
    requireValid(missionIds.has(question.mission) && missionById.get(question.mission).domain === question.domain
      && objectiveIds.has(question.objectiveId) && question.prompt && question.explanation
      && question.options.length >= 2 && new Set(question.options).size === question.options.length,
    'Invalid question: ' + question.id);
  }
  const byId = new Map(course.questionBank.map(question => [question.id, question]));
  for (const mission of course.missions) {
    for (const objective of mission.objectives) {
      const question = byId.get(objective.id);
      requireValid(question?.objectiveId === objective.id && question.mission === mission.id,
        'Missing practice question: ' + objective.id);
    }
  }
  for (const [mode, config] of Object.entries(course.assessments)) {
    requireValid(config.counts.length === course.domains.length
      && config.counts.every((count, index) => Number.isInteger(count) && count > 0
        && count <= course.questions.filter(question => question.domain === course.domains[index].id).length)
      && (config.minutes === null || config.minutes > 0), 'Invalid assessment: ' + mode);
  }
}

function renderCard(entry) {
  const isCourse = entry.kind === 'course';
  const name = isCourse ? 'Open course' : 'Try playground';
  const href = experienceHref(entry);
  return `<article class="catalog-card" data-kind="${entry.kind}" data-id="${entry.id}" data-category="${escape(entry.category)}">
    <div class="thumb thumb-${entry.theme}" aria-hidden="true">${art[entry.theme]}</div>
    <div class="card-content"><div class="card-label">${escape(entry.category)}</div>
      <h3><a href="${href}">${escape(entry.title)}</a></h3>
      <p>${escape(entry.description)}</p>
      <div class="card-footer"><span class="progress-caption">${escape(entry.meta)}</span><div class="card-choices"><a class="card-action" href="${href}" aria-label="${escape(name + ' · ' + entry.title)}">${name}</a>
      <button class="save-card" type="button" aria-label="${escape('Save ' + entry.title)}" aria-pressed="false"><span aria-hidden="true">☆</span></button></div></div>
    </div></article>`;
}

const inlineStyle = css => '<style>\n' + css.replaceAll(/<\/style/gi, '<\\/style') + '\n</style>';
const inlineScript = code => '<script type="module">\n' + code.replaceAll(/<\/script/gi, '<\\/script') + '\n</script>';
const stripModule = source => source
  .replace(/^import\s*\{[^}]*\}\s*from\s*'\.\/[^']+';\n/gm, '')
  .replace(/^export (?=(?:const|function) )/gm, '');

function render(template, data) {
  return template.replace(/\{\{([A-Z_]+)\}\}/g, (_, name) => {
    requireValid(Object.hasOwn(data, name), 'Missing template slot: ' + name);
    return data[name];
  });
}

async function write(relative, contents) {
  const target = siteFile(relative);
  await mkdir(new URL('.', target), { recursive: true });
  await writeFile(target, contents);
}

unique(catalog, 'catalog entry');
requireValid(/^https:\/\/ko-fi\.com\/[\w-]+$/.test(brand.support), 'Set a Ko-fi profile URL in the catalog configuration');
requireValid(/^[A-Za-z0-9]+$/.test(brand.supportWidgetId ?? ''), 'Set a Ko-fi widget ID in the catalog configuration');
for (const [id, goals] of Object.entries(challenges)) {
  requireValid(catalog.some(entry => entry.id === id), 'Unknown challenge experience: ' + id);
  unique(goals, id + ' goal');
  requireValid(goals.every(goal => goal.title && goal.task && Number.isInteger(goal.xp) && goal.xp > 0
    && typeof goal.passes === 'function'), 'Invalid goal: ' + id);
}
const gameCatalog = Object.fromEntries(Object.entries(challenges).map(([id, goals]) => [
  id, goals.map(({ id, title, xp }) => ({ id, title, xp })),
]));
const gameCode = 'const gameCatalog = ' + JSON.stringify(gameCatalog) + ';\n' + await readSource('app/game-progress.mjs');
function goalCode(id) {
  const list = (challenges[id] ?? []).map(({ passes, ...goal }) =>
    '{ ...' + JSON.stringify(goal) + ', passes: ' + passes.toString() + ' }');
  return 'const experienceId = ' + JSON.stringify(id) + ';\nconst challengeGoals = [' + list.join(',\n') + '];\n';
}

const categories = [...new Set(catalog.map(entry => entry.category))].sort();
unique(catalogFamilies, 'navigation category');
const filledFamilies = groupExperiences(catalog);

function renderDirectory() {
  return filledFamilies.map(({ id, label, entries }) => `<section class="directory-group" id="category-${id}" data-directory-group data-directory-family="${id}"><h2>${escape(label)} <small>${entries.length}</small></h2>
    <ul>${entries.map(entry => `<li data-directory-id="${entry.id}" data-directory-search="${escape(entry.title + ' ' + entry.category + ' ' + label + ' ' + entry.description)}"><a href="${experienceHref(entry)}">${escape(entry.title)}</a></li>`).join('')}</ul></section>`).join('\n');
}
const menuTemplate = await readSource('navigation.html');
function renderMenu(prefix) {
  return render(menuTemplate, {
    MENU_TOTAL: catalog.length,
    MENU_PREFIX: prefix,
    MENU_FAMILIES: filledFamilies.map(({ id, label, entries }) =>
      `<button type="button" data-menu-category="${id}" aria-pressed="false">${escape(label)} <span>${entries.length}</span></button>`).join('\n'),
    MENU_GROUPS: filledFamilies.map(({ id, label, entries }) => `<section class="tool-menu-group" data-menu-family="${id}"><h3>${escape(label)} <small>${entries.length}</small></h3>
      <ul>${entries.map(entry => `<li data-menu-search="${escape([entry.title, entry.category, label, entry.description].join(' ').toLowerCase())}"><a href="${experienceHref(entry, prefix)}"><span>${escape(entry.title)}</span>${entry.kind === 'course' ? '<small>Course</small>' : ''}</a></li>`).join('')}</ul></section>`).join('\n'),
  });
}
const navCss = await readSource('navigation.css');
const navScript = await readSource('app/navigation.mjs');
const outputScript = await readSource('app/browser-output.mjs');
const sharedTable = await readSource('tools/delimited.mjs');
const sharedZones = await readSource('tools/time-zone.mjs');
const resultSharing = await readSource('tools/result-sharing.mjs');
const rootMenu = renderMenu('./');
const nestedMenu = renderMenu('../../');
const css = await readSource('styles.css') + '\n' + navCss + '\n' + await readSource('platform.css');
const catalogScript = [gameCode, await readSource('app/catalog-ui.mjs'), await readSource('app/game-dashboard.mjs'), await readSource('app/daily.mjs')].join('\n');
const home = {
  SUPPORT: escape(brand.support),
  STYLE: inlineStyle(css),
  NAVIGATION: rootMenu,
  SCRIPT: inlineScript(catalogScript + '\n' + navScript),
  CATALOG: catalog.map(renderCard).join('\n'),
  DIRECTORY: renderDirectory(),
  TOTAL: catalog.length,
  CATEGORIES: categories.map(category =>
    `<option value="${escape(category)}">${escape(category)}</option>`).join(''),
};

const repoSetting = process.env.GITHUB_REPOSITORY;
const repository = repoSetting && /^[\w.-]+\/[\w.-]+$/.test(repoSetting) ? repoSetting : '';
const sourceLink = repository
  ? `<p><a href="https://github.com/${repository}">View source and contribution guide on GitHub</a></p>` : '';
const platformTemplate = await readSource('platform-page.html');
const byCatalogId = new Map(catalog.map(item => [item.id, item]));
unique(collections, 'collection');
for (const collection of collections) requireValid(collection.tools.every(id => byCatalogId.has(id)), 'Unknown tool in collection: ' + collection.id);
const collectionsMarkup = '<div class="collections-grid">' + collections.map(collection =>
  `<section class="prose-panel collection-card" id="${collection.id}"><h2>${escape(collection.title)}</h2><p>${escape(collection.summary)}</p><ol>${collection.tools.map(id => {
    const item = byCatalogId.get(id);
    return `<li><a href="${experienceHref(item)}">${escape(item.title)}</a><span>${escape(item.description)}</span></li>`;
  }).join('')}</ol></section>`).join('') + '</div>';

function platformPage(title, description, content, script = '') {
  return render(platformTemplate, { ...home, PAGE_TITLE: escape(title), PAGE_DESCRIPTION: escape(description),
    PAGE_CONTENT: content, SCRIPT: inlineScript(script + '\n' + navScript) });
}
const courseDefinitions = new Map();
for (const entry of catalog.filter(item => item.kind === 'course')) {
  const { default: course } = await import('./src/courses/' + entry.id + '.mjs');
  validateCourse(course, entry);
  courseDefinitions.set(entry.id, course);
}
const backupCatalog = catalog.map(({ id, kind }) => {
  const course = courseDefinitions.get(id);
  return { id, kind, goals: gameCatalog[id] ?? [], ...(course ? { study: {
    domains: course.domains.map(domain => domain.id),
    modes: Object.keys(course.assessments),
    missions: Object.fromEntries(course.missions.map(mission => [mission.id, mission.objectives.map(item => item.id)])),
    questions: Object.fromEntries(course.questionBank.map(question => [question.id, question.options.length])),
  } } : {}) };
});
await Promise.all([
  astroPilot ? writePilotScript('catalog', catalogScript) : write('index.html', render(await readSource('index.html'), home)),
  write('contribute.html', render(await readSource('contribute.html'), { ...home, SOURCE_LINK: sourceLink, SCRIPT: inlineScript(navScript) })),
  write('directory.html', render(await readSource('directory.html'), {
    ...home,
    SCRIPT: inlineScript(await readSource('app/directory-ui.mjs') + '\n' + navScript),
  })),
  write('collections.html', platformPage('Collections', 'Follow a short set of tools to finish a real task.', collectionsMarkup)),
  write('request.html', platformPage('Request a tool', 'Describe a problem you want Many Doors to help solve.',
    await readSource('request.html'), 'const requestRepository = ' + JSON.stringify(repository) + ';\n' + outputScript + '\n' + await readSource('app/request.mjs'))),
  write('backup.html', platformPage('Backup and restore', 'Move your saved Many Doors data to another browser or keep a local copy.',
    await readSource('backup.html'), 'const backupEntries = ' + JSON.stringify(backupCatalog) + ';\n' + outputScript + '\n' + await readSource('app/backup.mjs'))),
  write('support-widget.html', render(await readSource('support-widget.html'), {
    SUPPORT: home.SUPPORT,
    SUPPORT_WIDGET_ID: brand.supportWidgetId,
  })),
  write('.nojekyll', ''),
  cp(fromRoot('src/assets/'), siteFile('assets/'), { recursive: true }),
]);
await access(siteFile('assets/doorways.webp'));
const courseTemplate = await readSource('app/course.html');
const toolTemplate = await readSource('tools/playground.html');
const toolChallengePanel = await readSource('tools/challenge-panel.html');
const toolStyle = inlineStyle(css + '\n' + await readSource('tools/playground.css'));
const toolHelpers = await readSource('tools/playground-ui.mjs') + '\n' + await readSource('tools/challenge-ui.mjs');
const engine = (await Promise.all(['app/study.mjs', 'app/javascript-simulations.mjs', 'app/app.mjs'].map(readSource)))
  .map(stripModule).join('\n');
const courseStyle = inlineStyle(await readSource('app/course.css') + '\n' + navCss);

for (const entry of catalog) {
  requireValid(art[entry.theme], 'Missing artwork: ' + entry.id);
  if (entry.kind === 'course') {
    const course = courseDefinitions.get(entry.id);
    const file = 'courses/' + entry.id + '.mjs';
    const definition = (await readSource(file)).replace(/^export default /m, 'return ');
    const script = gameCode + '\n' + goalCode(entry.id) + 'const course = (() => {\n' + definition + '\n})();\n' + engine;
    if (astroPilot && entry.id === 'az-900') {
      await writePilotScript(entry.id, script);
      continue;
    }
    await write('courses/' + entry.id + '/index.html', render(courseTemplate, {
      TITLE: escape(course.title),
      SUPPORT: home.SUPPORT,
      STYLE: courseStyle,
      NAVIGATION: nestedMenu,
      SCRIPT: inlineScript(script + '\n' + navScript),
    }));
  } else {
    requireValid(entry.kind === 'tool', 'Unknown experience type: ' + entry.kind);
    const stem = 'tools/' + entry.id;
    const content = await readSource(stem + '.html');
    const clipboard = ['json-csv-converter', 'text-encoding', 'calendar-exporter', 'expense-tracker'].includes(entry.id);
    const includesSharing = content.includes('data-share-result');
    const includesTable = ['csv-viewer', 'json-csv-converter', 'expense-tracker'].includes(entry.id);
    const toolScript = [
      gameCode, goalCode(entry.id), toolHelpers,
      clipboard || includesSharing ? outputScript : '', includesTable ? sharedTable : '',
      ['time-zone-planner', 'calendar-exporter'].includes(entry.id) ? sharedZones : '',
      await readSource(stem + '.mjs'), includesSharing ? resultSharing : '',
    ].join('\n');
    if (astroPilot && entry.id === 'unit-converter') {
      await writePilotScript(entry.id, toolScript);
      continue;
    }
    await write(stem + '/index.html', render(toolTemplate, {
      SUPPORT: home.SUPPORT,
      TITLE: escape(entry.title),
      DESCRIPTION: escape(entry.description),
      CATEGORY: escape(entry.category),
      CHALLENGE_PANEL: toolChallengePanel,
      CONTENT: content,
      STYLE: toolStyle,
      NAVIGATION: nestedMenu,
      SCRIPT: inlineScript(toolScript + '\n' + navScript),
    }));
  }
}

console.log((astroPilot ? 'Prepared Astro pilot input for ' : 'Built Many Doors with ') + catalog.length + ' experiences.');
