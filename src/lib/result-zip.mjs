import { BlobReader, BlobWriter, ZipWriter } from '@zip.js/zip.js';

function uniqueFilename(rawName, used) {
  const sanitized = rawName.split(/[\\/]/).at(-1).replace(/[<>:"|?*\x00-\x1f]/g, '_');
  const name = sanitized && !/^\.+$/.test(sanitized) ? sanitized : 'result';
  const extension = name.lastIndexOf('.') > 0 ? name.slice(name.lastIndexOf('.')) : '';
  const stem = extension ? name.slice(0, -extension.length) : name;
  let candidate = name;
  let index = 2;
  while (used.has(candidate.toLowerCase())) candidate = stem + '-' + index++ + extension;
  used.add(candidate.toLowerCase());
  return candidate;
}

export async function zipResults(downloads) {
  const used = new Set();
  const writer = new ZipWriter(new BlobWriter('application/zip'));
  try {
    for (const { name, blob } of downloads) {
      await writer.add(uniqueFilename(name, used), new BlobReader(blob), { level: 0, useWebWorkers: false });
    }
  } catch (error) {
    await writer.close().catch(() => {});
    throw error;
  }
  return writer.close();
}
