import { brand, catalog, catalogFamilies } from '../catalog.mjs';
import { art } from '../catalog-art.mjs';
import { collectionTopics, collections } from '../collections.mjs';
import { challenges } from '../app/challenges.mjs';

const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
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

const catalogIds = unique(catalog, 'catalog entry');
requireValid(/^https:\/\/ko-fi\.com\/[\w-]+$/.test(brand.support), 'Set a Ko-fi profile URL in the catalog configuration');
requireValid(/^[A-Za-z0-9]+$/.test(brand.supportWidgetId ?? ''), 'Set a Ko-fi widget ID in the catalog configuration');
for (const [id, goals] of Object.entries(challenges)) {
  requireValid(catalogIds.has(id), 'Unknown challenge experience: ' + id);
  unique(goals, id + ' goal');
  requireValid(goals.every(goal => goal.title && goal.task && Number.isInteger(goal.xp) && goal.xp > 0
    && typeof goal.passes === 'function'), 'Invalid goal: ' + id);
}
export const gameCatalog = Object.fromEntries(Object.entries(challenges).map(([id, goals]) => [
  id, goals.map(({ id, title, xp }) => ({ id, title, xp })),
]));

unique(catalogFamilies, 'navigation category');
const collectionTopicIds = unique(collectionTopics, 'collection topic');
unique(collections, 'collection');
for (const collection of collections) {
  requireValid(collectionTopicIds.has(collection.topic), 'Unknown collection topic: ' + collection.id);
  requireValid(collection.tools.every(id => catalogIds.has(id)), 'Unknown tool in collection: ' + collection.id);
}

const definitions = import.meta.glob('../courses/*.mjs', { eager: true, import: 'default' });
const toolMarkup = import.meta.glob('../tools/*.html', { eager: true, import: 'default', query: '?raw' });
const toolScripts = import.meta.glob('../tools/*.mjs');
export const courseDefinitions = new Map();
export const toolContent = new Map();
for (const entry of catalog) {
  const { id, kind, theme } = entry;
  requireValid(art[theme], 'Missing artwork: ' + id);
  if (kind === 'course') {
    const course = definitions['../courses/' + id + '.mjs'];
    requireValid(course, 'Missing course definition: ' + id);
    validateCourse(course, entry);
    courseDefinitions.set(id, course);
  } else {
    const html = toolMarkup['../tools/' + id + '.html'];
    requireValid(html && toolScripts['../tools/' + id + '.mjs'], 'Missing playground files: ' + id);
    toolContent.set(id, html);
  }
}

export const backupEntries = catalog.map(({ id, kind }) => {
  const course = courseDefinitions.get(id);
  return { id, kind, goals: gameCatalog[id] ?? [], ...(course ? { study: {
    domains: course.domains.map(domain => domain.id),
    modes: Object.keys(course.assessments),
    missions: Object.fromEntries(course.missions.map(mission => [mission.id, mission.objectives.map(item => item.id)])),
    questions: Object.fromEntries(course.questionBank.map(question => [question.id, question.options.length])),
  } } : {}) };
});
