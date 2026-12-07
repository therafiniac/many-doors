export async function copyBrowserText(value, fallback) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    fallback.hidden = false;
    fallback.value = value;
    fallback.focus();
    fallback.select();
    return false;
  }
}
export function downloadBrowserFile(name, contents, type = 'text/plain;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([contents], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
