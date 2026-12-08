import { mountFileWorkflow } from '../app/file-workflow.mjs';
import { searchablePdf } from '../lib/pdf-ocr.mjs';

mountFileWorkflow(searchablePdf);
