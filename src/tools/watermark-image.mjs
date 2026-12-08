import { mountFileWorkflow } from '../app/file-workflow.mjs';
import { reencodeImages } from '../lib/image-batch.mjs';

mountFileWorkflow(reencodeImages, { maxFiles: 10, zipName: 'watermarked-images.zip', acceptHandoff: true });
