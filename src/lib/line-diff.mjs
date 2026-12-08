export function compareLines(before, after) {
  const original = before ? before.split(/\r\n|\r|\n/) : [];
  const updated = after ? after.split(/\r\n|\r|\n/) : [];
  if (original.length > 300 || updated.length > 300) throw new Error('Compare up to 300 lines per version.');
  const width = updated.length + 1;
  const shared = new Uint16Array((original.length + 1) * width);
  // Store the length of the longest common subsequence for each pair of remaining lines.
  for (let left = original.length - 1; left >= 0; left--) {
    for (let right = updated.length - 1; right >= 0; right--) {
      const index = left * width + right;
      shared[index] = original[left] === updated[right]
        ? 1 + shared[index + width + 1]
        : Math.max(shared[index + width], shared[index + 1]);
    }
  }
  const changes = [];
  let left = 0;
  let right = 0;
  while (left < original.length || right < updated.length) {
    if (left < original.length && right < updated.length && original[left] === updated[right]) {
      changes.push({ kind: 'unchanged', text: original[left++] });
      right++;
    } else if (left < original.length && (right === updated.length
      || shared[(left + 1) * width + right] >= shared[left * width + right + 1])) {
      changes.push({ kind: 'removed', text: original[left++] });
    } else {
      changes.push({ kind: 'added', text: updated[right++] });
    }
  }
  return changes;
}
