// Locks/unlocks text with a password (PBKDF2 + AES-GCM). Works in browsers and Node 20+.
const ITER = 250000;
const enc = new TextEncoder();
const b64 = (u8) => btoa(String.fromCharCode(...u8));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
// Case, spaces and İ/I do not matter when comparing passwords.
const norm = (pw) => String(pw ?? '').replace(/\s+/g, '').toLocaleLowerCase('tr').replace(/ı/g, 'i');

async function keyFor(password, salt) {
  const base = await crypto.subtle.importKey('raw', enc.encode(norm(password)), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export async function lock(password, text) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await keyFor(password, salt);
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(text)));
  return { v: 1, salt: b64(salt), iv: b64(iv), data: b64(data) };
}

// Returns the text, or null when the password is wrong.
export async function unlock(password, box) {
  try {
    const key = await keyFor(password, unb64(box.salt));
    const out = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, key, unb64(box.data));
    return new TextDecoder().decode(out);
  } catch {
    return null;
  }
}

// Several boxes hold the same text under different accepted spellings; any one opens it.
export async function unlockAny(password, boxes) {
  for (const box of [].concat(boxes)) {
    const text = await unlock(password, box);
    if (text !== null) return text;
  }
  return null;
}
