import { getCollection } from 'astro:content';

export async function getExperiences() {
  const entries = await getCollection('experiences');
  return entries.map(({ id, data }) => ({ id, ...data })).sort((left, right) => left.order - right.order);
}
