const LOCK_HASH_KEY = 'ctracker_app_lock_hash_v1';
const SESSION_UNLOCK_KEY = 'ctracker_session_unlocked_v1';

export async function sha256Hex(text: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(text);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic hash for insecure non-localhost HTTP contexts
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fnv-${(h >>> 0).toString(16)}`;
}

export function getEnvAccessKey(): string {
  const val = import.meta.env.VITE_APP_ACCESS_KEY;
  return typeof val === 'string' ? val.trim() : '';
}

export function loadAppLockHash(): string {
  try {
    return localStorage.getItem(LOCK_HASH_KEY) ?? '';
  } catch {
    return '';
  }
}

export function saveAppLockHash(hash: string): void {
  try {
    if (!hash) localStorage.removeItem(LOCK_HASH_KEY);
    else localStorage.setItem(LOCK_HASH_KEY, hash);
  } catch {
    // Ignore storage errors
  }
}

export function isLockEnabled(): boolean {
  return Boolean(loadAppLockHash() || getEnvAccessKey());
}

export function isSessionUnlocked(): boolean {
  if (!isLockEnabled()) return true;
  try {
    return sessionStorage.getItem(SESSION_UNLOCK_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setSessionUnlocked(unlocked: boolean): void {
  try {
    if (unlocked) sessionStorage.setItem(SESSION_UNLOCK_KEY, 'true');
    else sessionStorage.removeItem(SESSION_UNLOCK_KEY);
  } catch {
    // Ignore storage errors
  }
}

export async function verifyAccessKey(candidate: string): Promise<boolean> {
  const trimmed = candidate.trim();
  if (!trimmed) return false;

  const storedHash = loadAppLockHash();
  if (storedHash) {
    const candidateHash = await sha256Hex(trimmed);
    if (candidateHash === storedHash) return true;
  }

  const envKey = getEnvAccessKey();
  if (envKey && trimmed === envKey) {
    return true;
  }

  return false;
}
