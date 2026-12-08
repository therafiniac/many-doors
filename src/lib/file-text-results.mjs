import { fileStem } from '../app/file-workflow.mjs';

export async function checksumFile([file], values) {
  if (!crypto.subtle) throw new Error('Open the checksum tool over HTTPS to calculate a digest.');
  const algorithm = values.get('algorithm');
  const digest = await crypto.subtle.digest(algorithm, await file.arrayBuffer());
  const text = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  const expected = values.get('expected').trim().toLowerCase();
  if (expected && (!/^[a-f0-9]+$/.test(expected) || expected.length !== text.length)) {
    throw new Error('Enter a ' + text.length + '-character hexadecimal checksum for ' + algorithm + '.');
  }
  return {
    text,
    downloads: [{
      name: fileStem(file.name) + '-' + algorithm.toLowerCase() + '.txt',
      blob: new Blob([text + '\n'], { type: 'text/plain' }),
    }],
    message: expected ? (expected === text ? 'The checksums match.' : 'The checksums differ.') : 'Your ' + algorithm + ' checksum is ready.',
  };
}

export async function imageToBase64([file], values) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const header = String.fromCharCode(...bytes);
  let type;
  if ([137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => bytes[index] === byte)) type = 'image/png';
  else if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) type = 'image/jpeg';
  else if (header.startsWith('RIFF') && header.slice(8, 12) === 'WEBP') type = 'image/webp';
  if (!type) throw new Error('Choose a PNG, JPG, or WebP file.');
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve(reader.result));
    reader.addEventListener('error', () => reject(new Error('This image could not be read.')));
    reader.readAsDataURL(new Blob([file], { type }));
  });
  const text = values.get('format') === 'base64' ? dataUrl.slice(dataUrl.indexOf(',') + 1) : dataUrl;
  return {
    text,
    downloads: [{ name: fileStem(file.name) + '-base64.txt', blob: new Blob([text + '\n'], { type: 'text/plain' }) }],
    message: 'Your encoded image is ready.',
  };
}
