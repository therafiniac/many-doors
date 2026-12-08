const storeName = 'outputs';
const lifetime = 5 * 60_000;
const prefix = '#file-transfer=';

async function withHandoffStore(action) {
  const database = await new Promise((resolve, reject) => {
    const request = indexedDB.open('many-doors-file-handoff', 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(storeName, { keyPath: 'id' }).createIndex('expires', 'expires');
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('File handoff storage is unavailable.'));
  });
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      let result;
      transaction.oncomplete = () => resolve(result);
      transaction.onabort = () => reject(transaction.error);
      const expired = store.index('expires').openKeyCursor(IDBKeyRange.upperBound(Date.now()));
      expired.onsuccess = () => {
        const cursor = expired.result;
        if (!cursor) return;
        store.delete(cursor.primaryKey);
        cursor.continue();
      };
      action(store, value => { result = value; });
    });
  } finally {
    database.close();
  }
}

export function bindFileHandoff(button, { href, label, getFile, status }) {
  button.addEventListener('click', async () => {
    const file = getFile();
    if (!file) return;
    const target = new URL(href, location.href);
    const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('');
    button.disabled = true;
    status.textContent = 'Preparing file for ' + label + '…';
    try {
      const record = { id, target: target.pathname, expires: Date.now() + lifetime, ...file };
      await withHandoffStore(store => store.put(record));
      if (!button.isConnected || getFile() !== file) {
        await withHandoffStore(store => store.delete(id));
        return;
      }
      target.hash = prefix + id;
      location.assign(target.href);
    } catch {
      if (button.isConnected && getFile() === file) {
        status.textContent = 'File handoff is unavailable. Download the result to open it in the next tool.';
      }
    } finally {
      button.disabled = false;
    }
  });
}

export async function receiveFileHandoff(input, status) {
  if (!location.hash.startsWith(prefix)) return;
  const id = location.hash.slice(prefix.length);
  if (!/^[a-f0-9]{32}$/.test(id)) return;

  try {
    const record = await withHandoffStore((store, resolve) => {
      const request = store.get(id);
      request.onsuccess = () => {
        const entry = request.result;
        if (!entry || entry.target !== location.pathname || entry.expires <= Date.now()) return;
        store.delete(id);
        resolve(entry);
      };
    });
    const url = new URL(location.href);
    url.hash = '';
    history.replaceState(history.state, '', url);
    if (input.files.length) return;
    if (!record) {
      status.textContent = 'This file handoff expired or was already used. Choose a file to continue.';
      return;
    }
    const transfer = new DataTransfer();
    transfer.items.add(new File([record.blob], record.name, { type: record.blob.type }));
    input.files = transfer.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
    status.textContent = 'Loaded ' + record.name + ' from the previous tool.';
  } catch {
    if (!input.files.length) status.textContent = 'Could not open the handed-off file. Choose a file to continue.';
  }
}
