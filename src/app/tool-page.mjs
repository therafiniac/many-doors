import { experienceId } from './page-data.mjs';

const activities = import.meta.glob('../tools/*.mjs');
await activities['../tools/' + experienceId + '.mjs']();
if (document.querySelector('[data-share-result]')) {
  await import('./result-sharing.mjs');
}
