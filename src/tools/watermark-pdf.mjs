import { mountFileWorkflow } from '../app/file-workflow.mjs';
import { watermarkPdf } from '../lib/pdf-file-tools.mjs';

mountFileWorkflow(watermarkPdf);
