import type { APIRoute } from 'astro';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const englishModel = require.resolve('@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz');

export const GET: APIRoute = async () => new Response(await readFile(englishModel), {
  headers: { 'Content-Type': 'application/octet-stream' },
});
