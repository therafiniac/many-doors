import { mountFileWorkflow } from '../app/file-workflow.mjs';
import { splitPdf } from '../lib/pdf-file-tools.mjs';

mountFileWorkflow(splitPdf, { zipName: 'split-pdfs.zip' });
