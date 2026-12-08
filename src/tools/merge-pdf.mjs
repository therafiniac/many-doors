import { mountFileWorkflow } from '../app/file-workflow.mjs';
import { mergePdfs } from '../lib/pdf-file-tools.mjs';

mountFileWorkflow(mergePdfs, { minFiles: 2, maxFiles: 20 });
