import { mountFileWorkflow } from '../app/file-workflow.mjs';
import { mergePdfs } from '../lib/pdf-file-tools.mjs';

mountFileWorkflow(mergePdfs, {
  minFiles: 2, maxFiles: 20,
  nextTool: { href: '../compress-pdf/index.html', label: 'Compress PDF', maxBytes: 50_000_000 },
});
