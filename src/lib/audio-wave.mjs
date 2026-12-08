export function encodeTrimmedWave(audio, first, last) {
  const channels = Array.from({ length: audio.numberOfChannels }, (_, index) => audio.getChannelData(index));
  const frameSize = channels.length * 2;
  const payloadSize = (last - first) * frameSize;
  const bytes = new ArrayBuffer(44 + payloadSize);
  const view = new DataView(bytes);
  const writeTag = (tag, offset) => {
    for (let index = 0; index < tag.length; index++) view.setUint8(offset + index, tag.charCodeAt(index));
  };
  writeTag('RIFF', 0);
  view.setUint32(4, 36 + payloadSize, true);
  writeTag('WAVE', 8);
  writeTag('fmt ', 12);
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels.length, true);
  view.setUint32(24, audio.sampleRate, true);
  view.setUint32(28, audio.sampleRate * frameSize, true);
  view.setUint16(32, frameSize, true);
  view.setUint16(34, 16, true);
  writeTag('data', 36);
  view.setUint32(40, payloadSize, true);
  let offset = 44;
  for (let frame = first; frame < last; frame++) {
    for (const channel of channels) {
      const sample = Math.max(-1, Math.min(1, channel[frame]));
      view.setInt16(offset, Math.round(sample * (sample < 0 ? 32768 : 32767)), true);
      offset += 2;
    }
  }
  return new Blob([bytes], { type: 'audio/wav' });
}
