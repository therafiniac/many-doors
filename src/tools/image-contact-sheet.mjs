import { mountFileWorkflow } from '../app/file-workflow.mjs';
import { createContactSheet } from '../lib/image-sheets.mjs';

mountFileWorkflow(createContactSheet, { minFiles: 2, maxFiles: 24 });
