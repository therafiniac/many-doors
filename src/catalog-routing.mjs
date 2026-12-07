import { catalogFamilies } from './catalog.mjs';

export function experienceHref(entry, prefix = './') {
  return prefix + (entry.kind === 'course' ? 'courses/' : 'tools/') + entry.id + '/index.html';
}

export function groupExperiences(entries) {
  const families = [...catalogFamilies, { id: 'more', label: 'More topics', categories: [] }]
    .map(family => ({ ...family, entries: [] }));
  const otherTopics = families.at(-1);
  for (const entry of entries) {
    const courseFamily = entry.kind === 'course' && families.find(family => family.courses);
    const family = courseFamily || families.find(group => group.categories.includes(entry.category)) || otherTopics;
    family.entries.push(entry);
  }
  const filledFamilies = families.filter(family => family.entries.length);
  for (const family of filledFamilies) family.entries.sort((left, right) => left.title.localeCompare(right.title, 'en'));

  return filledFamilies;
}
