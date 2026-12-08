import { mountFileWorkflow } from '../app/file-workflow.mjs';
import { rotatePdf } from '../lib/pdf-file-tools.mjs';

mountFileWorkflow(rotatePdf);
