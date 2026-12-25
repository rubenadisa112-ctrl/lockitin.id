import type { AuthUser, Interest, Role } from "@/lib/types";
import {
  STORAGE_KEYS,
  clearDemoStore,
  makeId,
  readStoreNullable,
  writeStore,
  type DemoAccount,
} from "@/lib/demo-store";

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: "usr-budi",
    name: "Budi Peserta",
    email: "budi@demo.lockitin.id",
    role: "user",
    interests: ["Live cooking", "Seni & Budaya"],
    organizerId: null,
  },
  {
    id: "usr-siti",
    name: "Siti Organizer",
    email: "siti@demo.lockitin.id",
    role: "organizer",
    interests: ["Live cooking", "Networking"],
    organizerId: null,
  },
  {
    id: "usr-admin",
    name: "Admin Lockitin",
    email: "admin@demo.lockitin.id",
    role: "admin",
    interests: ["Live cooking", "Seni & Budaya"],
    organizerId: null,
  },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string) {
  return EMAIL_RE.test(email.trim());
}

export function getAccounts(): DemoAccount[] {
  const stored = readStoreNullable<DemoAccount[]>(STORAGE_KEYS.accounts);
  if (stored && Array.isArray(stored) && stored.length > 0) {
    return stored;
  }
  writeStore(STORAGE_KEYS.accounts, DEMO_ACCOUNTS);
  return [...DEMO_ACCOUNTS];
}

function saveAccounts(accounts: DemoAccount[]) {
  writeStore(STORAGE_KEYS.accounts, accounts);
}

function accountToUser(account: DemoAccount): AuthUser {
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    role: account.role,
    interests: (account.interests ?? []) as Interest[],
    organizerId: account.organizerId ?? null,
  };
}

export function getSession(): AuthUser | null {
  const stored = readStoreNullable<AuthUser>(STORAGE_KEYS.session);
  if (!stored || !stored.id || !stored.email) return null;
  return stored;
}

export function saveSession(user: AuthUser) {
  writeStore(STORAGE_KEYS.session, user);
}

export function clearSession() {
  writeStore(STORAGE_KEYS.session, null);
}

export function logout() {
  clearSession();
}

export type AuthResult =
  | { ok: true; user: AuthUser }
  | { ok: false; message: string };

export function login(email: string, password: string): AuthResult {
  const cleanEmail = email.trim().toLowerCase();
  if (!isValidEmail(cleanEmail)) {
    return { ok: false, message: "Format email belum valid." };
  }
  if (!password || password.length === 0) {
    return { ok: false, message: "Kata sandi wajib diisi." };
  }

  const accounts = getAccounts();
  let account = accounts.find(
    (item) => item.email.toLowerCase() === cleanEmail,
  );

  if (!account) {
    account = {
      id: makeId("usr"),
      name: cleanEmail.split("@")[0] || "Peserta",
      email: cleanEmail,
      role: "user",
      interests: ["Live cooking"],
      organizerId: null,
    };
    accounts.push(account);
    saveAccounts(accounts);
  }

  const user = accountToUser(account);
  saveSession(user);
  return { ok: true, user };
}

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
  interests: Interest[];
};

export function register(input: RegisterInput): AuthResult {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();

  if (name.length < 2) {
    return { ok: false, message: "Nama minimal 2 karakter." };
  }
  if (!isValidEmail(email)) {
    return { ok: false, message: "Format email belum valid." };
  }
  if (!input.password || input.password.length < 8) {
    return { ok: false, message: "Kata sandi minimal 8 karakter." };
  }
  if (input.interests.length === 0) {
    return { ok: false, message: "Pilih minimal satu minat." };
  }

  const accounts = getAccounts();
  const existing = accounts.find(
    (item) => item.email.toLowerCase() === email,
  );

  let account: DemoAccount;
  if (existing) {
    account = {
      ...existing,
      name,
      interests: input.interests,
    };
    saveAccounts(accounts.map((item) => (item.id === account.id ? account : item)));
  } else {
    account = {
      id: makeId("usr"),
      name,
      email,
      role: "user",
      interests: input.interests,
      organizerId: null,
    };
    accounts.push(account);
    saveAccounts(accounts);
  }

  const user = accountToUser(account);
  saveSession(user);
  return { ok: true, user };
}

export function loginAs(role: Role): AuthResult {
  const seed = DEMO_ACCOUNTS.find((item) => item.role === role);
  if (!seed) {
    return { ok: false, message: "Peran demo tidak dikenal." };
  }

  const accounts = getAccounts();
  let account = accounts.find(
    (item) => item.email.toLowerCase() === seed.email.toLowerCase(),
  );
  if (!account) {
    account = { ...seed };
    accounts.push(account);
    saveAccounts(accounts);
  }

  const user = accountToUser(account);
  saveSession(user);
  return { ok: true, user };
}

export function updateAccount(
  userId: string,
  patch: Partial<DemoAccount>,
): DemoAccount | null {
  const accounts = getAccounts();
  let updated: DemoAccount | null = null;
  const next = accounts.map((item) => {
    if (item.id !== userId) return item;
    updated = { ...item, ...patch };
    return updated;
  });
  if (updated) saveAccounts(next);
  return updated;
}

export function updateSession(patch: Partial<AuthUser>) {
  const current = getSession();
  if (!current) return null;
  const next = { ...current, ...patch };
  saveSession(next);
  return next;
}

export function resetDemoAuth() {
  clearDemoStore();
}

export function getSessionForEmail(email: string): AuthUser | null {
  const accounts = getAccounts();
  const account = accounts.find(
    (item) => item.email.toLowerCase() === email.trim().toLowerCase(),
  );
  return account ? accountToUser(account) : null;
}

export function demoParticipants() {
  return getAccounts().map((account) => ({
    id: account.id,
    name: account.name,
    email: account.email,
    role: account.role,
  }));
}
