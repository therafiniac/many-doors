import { mountFileWorkflow } from '../app/file-workflow.mjs';
import { checksumFile } from '../lib/file-text-results.mjs';

mountFileWorkflow(checksumFile);
