import { loadState, saveState, STORAGE_KEYS } from '@/utils/storage';
import { uid } from '@/utils/helpers';

// Simulated auth service backed by LocalStorage.
// In a real app this would call a backend via axios.

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

function hashPassword(pw) {
  // NOT secure — demo only. Do not use in production.
  let h = 0;
  for (let i = 0; i < pw.length; i++) {
    h = (h << 5) - h + pw.charCodeAt(i);
    h |= 0;
  }
  return `h_${h}`;
}

export async function signup({ name, email, password }) {
  await delay(600);
  const users = loadState(STORAGE_KEYS.USERS, []);
  const exists = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    const err = new Error('An account with this email already exists.');
    err.code = 'EMAIL_TAKEN';
    throw err;
  }
  const user = {
    id: uid('usr'),
    name,
    email,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
    avatarColor: 'blue',
  };
  users.push(user);
  saveState(STORAGE_KEYS.USERS, users);
  saveState(STORAGE_KEYS.USER, { id: user.id, name: user.name, email: user.email, avatarColor: user.avatarColor });
  return { id: user.id, name: user.name, email: user.email, avatarColor: user.avatarColor };
}

export async function login({ email, password, remember }) {
  await delay(600);
  const users = loadState(STORAGE_KEYS.USERS, []);
  const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user || user.passwordHash !== hashPassword(password)) {
    const err = new Error('Invalid email or password.');
    err.code = 'INVALID_CREDENTIALS';
    throw err;
  }
  const session = { id: user.id, name: user.name, email: user.email, avatarColor: user.avatarColor, remember: !!remember };
  saveState(STORAGE_KEYS.USER, session);
  return session;
}

export function logout() {
  removeState(STORAGE_KEYS.USER);
}

export function getCurrentUser() {
  return loadState(STORAGE_KEYS.USER, null);
}

export function updateProfile(updates) {
  const current = loadState(STORAGE_KEYS.USER, null);
  if (!current) return null;
  const updated = { ...current, ...updates };
  saveState(STORAGE_KEYS.USER, updated);
  const users = loadState(STORAGE_KEYS.USERS, []);
  const idx = users.findIndex((u) => u.id === current.id);
  if (idx >= 0) {
    users[idx] = { ...users[idx], ...updates };
    saveState(STORAGE_KEYS.USERS, users);
  }
  return updated;
}
