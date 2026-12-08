import { mountFileWorkflow } from '../app/file-workflow.mjs';
import { imagesToPdf } from '../lib/pdf-file-tools.mjs';

mountFileWorkflow(imagesToPdf, { maxFiles: 30 });
