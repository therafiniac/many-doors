import jsQR from 'jsqr';

self.addEventListener('message', ({ data }) => {
  const { pixels, width, height } = data;
  const result = jsQR(pixels, width, height, { inversionAttempts: 'attemptBoth' });
  self.postMessage(result?.data ?? null);
});
