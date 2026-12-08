import { mountFileWorkflow } from '../app/file-workflow.mjs';
import { cleanCsv } from '../lib/csv-cleaner.mjs';

mountFileWorkflow(cleanCsv, { maxBytes: 1_000_000 });
