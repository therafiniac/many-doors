import { mountFileWorkflow } from '../app/file-workflow.mjs';
import { imageToBase64 } from '../lib/file-text-results.mjs';

mountFileWorkflow(imageToBase64, { maxBytes: 1_000_000 });
