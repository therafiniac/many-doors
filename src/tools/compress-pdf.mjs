import { mountFileWorkflow } from '../app/file-workflow.mjs';
import { compressPdf } from '../lib/pdf-file-tools.mjs';

mountFileWorkflow(compressPdf, { acceptHandoff: true });
