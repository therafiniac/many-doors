import { mountFileWorkflow } from '../app/file-workflow.mjs';
import { ocrPdf } from '../lib/pdf-ocr.mjs';

mountFileWorkflow(ocrPdf);
