export const ADMIN_CREDENTIAL_KEY = "7th_archive_admin_credential_v1";
export const ADMIN_SESSION_KEY = "7th_archive_admin_session_v1";
export const ADMIN_LOCKOUT_KEY = "7th_archive_admin_lockout_v1";

export const MAX_FAILED_ATTEMPTS = 5;
export const LOCKOUT_DURATION_MS = 60_000;
const PBKDF2_ITERATIONS = 100_000;

export interface StoredAdminCredential {
  email: string;
  saltHex: string;
  hashHex: string;
  iterations: number;
  autoLockMinutes: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminSession {
  token: string;
  email: string;
  createdAt: number;
  lastActivityAt: number;
  expiresAt: number;
}

export interface LockoutState {
  failedAttempts: number;
  lockedUntil: number;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim();
  const out = new Uint8Array(Math.floor(clean.length / 2));
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function generateSaltHex(byteLength = 16): string {
  const bytes = new Uint8Array(byteLength);
  globalThis.crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

export function generateSessionToken(): string {
  const bytes = new Uint8Array(32);
  globalThis.crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

export async function derivePasswordHash(
  password: string,
  saltHex: string,
  iterations = PBKDF2_ITERATIONS
): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error("Web Crypto API is unavailable in this environment.");
  }

  const encoder = new TextEncoder();
  const baseKey = await subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const saltBytes = hexToBytes(saltHex);
  const derived = await subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: saltBytes as BufferSource,
      iterations,
      hash: "SHA-256",
    },
    baseKey,
    256
  );
  return bytesToHex(new Uint8Array(derived));
}

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: "Too short" | "Weak" | "Fair" | "Good" | "Strong";
  valid: boolean;
}

export function evaluatePasswordStrength(password: string): PasswordStrength {
  if (password.length < 8) {
    return { score: 0, label: "Too short", valid: false };
  }
  let pts = 1;
  if (password.length >= 12) pts += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) pts += 1;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) pts += 1;

  const score = Math.min(4, pts) as 0 | 1 | 2 | 3 | 4;
  const labels: Record<0 | 1 | 2 | 3 | 4, PasswordStrength["label"]> = {
    0: "Too short",
    1: "Weak",
    2: "Fair",
    3: "Good",
    4: "Strong",
  };
  return { score, label: labels[score], valid: true };
}

export function loadAdminCredential(): StoredAdminCredential | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ADMIN_CREDENTIAL_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredAdminCredential;
    if (!parsed.email || !parsed.saltHex || !parsed.hashHex) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function createOrUpdateAdminCredential(
  email: string,
  password: string,
  autoLockMinutes = 30
): Promise<StoredAdminCredential> {
  const cleanEmail = email.trim().toLowerCase();
  const saltHex = generateSaltHex(16);
  const hashHex = await derivePasswordHash(password, saltHex, PBKDF2_ITERATIONS);
  const now = new Date().toISOString();
  const existing = loadAdminCredential();

  const credential: StoredAdminCredential = {
    email: cleanEmail,
    saltHex,
    hashHex,
    iterations: PBKDF2_ITERATIONS,
    autoLockMinutes,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };

  if (typeof window !== "undefined") {
    window.localStorage.setItem(ADMIN_CREDENTIAL_KEY, JSON.stringify(credential));
  }
  return credential;
}

export function updateAdminAutoLock(autoLockMinutes: number): StoredAdminCredential | null {
  const existing = loadAdminCredential();
  if (!existing || typeof window === "undefined") return null;
  const updated: StoredAdminCredential = {
    ...existing,
    autoLockMinutes,
    updatedAt: new Date().toISOString(),
  };
  window.localStorage.setItem(ADMIN_CREDENTIAL_KEY, JSON.stringify(updated));
  return updated;
}

export function clearAdminCredential(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ADMIN_CREDENTIAL_KEY);
  window.localStorage.removeItem(ADMIN_LOCKOUT_KEY);
  window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
}

export async function verifyAdminCredentials(
  email: string,
  password: string,
  credential: StoredAdminCredential
): Promise<boolean> {
  const normalized = email.trim().toLowerCase();
  const emailMatches = constantTimeEqual(normalized, credential.email.toLowerCase());
  const computedHash = await derivePasswordHash(
    password,
    credential.saltHex,
    credential.iterations || PBKDF2_ITERATIONS
  );
  const hashMatches = constantTimeEqual(computedHash, credential.hashHex);
  return emailMatches && hashMatches;
}

export function loadLockoutState(): LockoutState {
  if (typeof window === "undefined") {
    return { failedAttempts: 0, lockedUntil: 0 };
  }
  try {
    const raw = window.localStorage.getItem(ADMIN_LOCKOUT_KEY);
    if (!raw) return { failedAttempts: 0, lockedUntil: 0 };
    const parsed = JSON.parse(raw) as Partial<LockoutState>;
    return {
      failedAttempts: Number(parsed.failedAttempts ?? 0),
      lockedUntil: Number(parsed.lockedUntil ?? 0),
    };
  } catch {
    return { failedAttempts: 0, lockedUntil: 0 };
  }
}

export function recordFailedLogin(): LockoutState {
  const current = loadLockoutState();
  const now = Date.now();
  const baseAttempts = current.lockedUntil > 0 && current.lockedUntil <= now ? 0 : current.failedAttempts;
  const failedAttempts = baseAttempts + 1;
  const lockedUntil =
    failedAttempts >= MAX_FAILED_ATTEMPTS ? now + LOCKOUT_DURATION_MS : 0;
  const next: LockoutState = { failedAttempts, lockedUntil };
  if (typeof window !== "undefined") {
    window.localStorage.setItem(ADMIN_LOCKOUT_KEY, JSON.stringify(next));
  }
  return next;
}

export function clearLockoutState(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ADMIN_LOCKOUT_KEY);
}

export function createAdminSession(email: string, autoLockMinutes = 30): AdminSession {
  const now = Date.now();
  const ttlMs = Math.max(5, autoLockMinutes) * 60_000;
  const session: AdminSession = {
    token: generateSessionToken(),
    email: email.trim().toLowerCase(),
    createdAt: now,
    lastActivityAt: now,
    expiresAt: now + ttlMs,
  };
  if (typeof window !== "undefined") {
    window.sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
  }
  return session;
}

export function loadActiveAdminSession(): AdminSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as AdminSession;
    if (!session.token || !session.expiresAt || Date.now() >= session.expiresAt) {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function touchAdminSession(autoLockMinutes = 30): void {
  const session = loadActiveAdminSession();
  if (!session || typeof window === "undefined") return;
  const now = Date.now();
  const next: AdminSession = {
    ...session,
    lastActivityAt: now,
    expiresAt: now + Math.max(5, autoLockMinutes) * 60_000,
  };
  window.sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(next));
}

export function destroyAdminSession(): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
}
