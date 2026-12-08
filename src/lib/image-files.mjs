export const imageExtensions = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };

export async function openImage(file) {
  if (!file.size || file.size > 20_000_000) throw new Error('Choose an image up to 20 MB.');
  const url = URL.createObjectURL(file);
  const image = new Image();
  try {
    image.src = url;
    await image.decode();
    if (image.naturalWidth * image.naturalHeight > 36_000_000) {
      throw new Error('Choose an image with at most 36 million pixels.');
    }
    return image;
  } catch (error) {
    if (error instanceof DOMException) throw new Error('This browser could not open ' + file.name + '. Try PNG, JPEG, or WebP.');
    throw error;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function encodeImage(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob?.type === type) resolve(blob);
      else reject(new Error('This browser could not encode the requested format. Try PNG or JPEG.'));
    }, type, quality);
  });
}
