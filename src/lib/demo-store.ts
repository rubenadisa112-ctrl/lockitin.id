import type { AuthUser, EventReview, EventItem, Organizer, OrganizerApplication, TicketRecord } from "@/lib/types";

export const STORAGE_KEYS = {
  session: "lockitin_session",
  accounts: "lockitin_accounts",
  events: "lockitin_events",
  organizers: "lockitin_organizers",
  applications: "lockitin_applications",
  tickets: "lockitin_tickets",
  reviews: "lockitin_reviews",
  activeOrganizerId: "lockitin_activeOrganizerId",
} as const;

export type DemoAccount = {
  id: string;
  name: string;
  email: string;
  role: AuthUser["role"];
  interests: AuthUser["interests"];
  organizerId?: string | null;
};

export type StoredLocks = Array<{
  id: string;
  eventId: string;
  userId: string;
  quantity: number;
  status: "active" | "confirmed" | "released";
  expiresAt: string;
}>;

export type DemoStore = {
  session: AuthUser | null;
  accounts: DemoAccount[];
  events: EventItem[];
  organizers: Organizer[];
  applications: OrganizerApplication[];
  tickets: TicketRecord[];
  reviews: EventReview[];
  activeOrganizerId: string;
};

export function hasWindow() {
  return typeof window !== "undefined";
}

export function readStore<T>(key: string, fallback: T): T {
  if (!hasWindow()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function readStoreNullable<T>(key: string): T | null {
  if (!hasWindow()) return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function writeStore<T>(key: string, value: T) {
  if (!hasWindow()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Abaikan: localStorage penuh / diblokir.
  }
}

export function removeStore(key: string) {
  if (!hasWindow()) return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Abaikan.
  }
}

export function clearDemoStore() {
  if (!hasWindow()) return;
  Object.values(STORAGE_KEYS).forEach((key) => removeStore(key));
}

export function makeId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export function makeTicketCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789";
  let code = "LK";
  for (let i = 0; i < 10; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function slugifyTitle(value: string) {
  return (
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "baru"
  );
}
