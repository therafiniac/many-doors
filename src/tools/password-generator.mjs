import { $ } from '../app/playground-ui.mjs';

const groups = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{}:,.?',
};
const randomByte = new Uint8Array(1);
const form = $('#password-form');
const output = $('#password-result');
const status = $('#password-status');
const copy = $('#password-copy');

function randomIndex(size) {
  const limit = 256 - 256 % size;
  do {
    crypto.getRandomValues(randomByte);
  } while (randomByte[0] >= limit);
  return randomByte[0] % size;
}

function generatePassword(length, selected) {
  const alphabet = selected.join('');
  // Reject whole candidates that miss a selected group so valid outputs remain equally likely.
  while (true) {
    let candidate = '';
    for (let index = 0; index < length; index++) candidate += alphabet[randomIndex(alphabet.length)];
    if (selected.every(group => Array.from(candidate).some(character => group.includes(character)))) return candidate;
  }
}

function clearPassword() {
  output.value = '';
  copy.disabled = true;
}

form.addEventListener('submit', event => {
  event.preventDefault();
  clearPassword();
  const values = new FormData(form);
  const selected = Object.entries(groups).filter(([name]) => values.has(name)).map(([, alphabet]) => alphabet);
  if (!selected.length) {
    status.textContent = 'Select at least one character type.';
    return;
  }
  output.value = generatePassword($('#password-length').valueAsNumber, selected);
  copy.disabled = false;
  status.textContent = 'Password generated.';
});

copy.addEventListener('click', async () => {
  const password = output.value;
  try {
    await navigator.clipboard.writeText(password);
    if (password === output.value) status.textContent = 'Password copied.';
  } catch {
    if (password !== output.value) return;
    output.focus();
    output.select();
    status.textContent = 'Password selected. Use your keyboard or browser to copy it.';
  }
});
window.addEventListener('pagehide', () => {
  clearPassword();
  status.textContent = 'Generate a password to begin.';
});
