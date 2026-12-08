import { mountFileWorkflow } from '../app/file-workflow.mjs';
import { extractPdfText } from '../lib/pdf-file-tools.mjs';

mountFileWorkflow(extractPdfText);
