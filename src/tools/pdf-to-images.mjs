import { mountFileWorkflow } from '../app/file-workflow.mjs';
import { pdfToImages } from '../lib/pdf-file-tools.mjs';

mountFileWorkflow(pdfToImages, { zipName: 'pdf-images.zip' });
