import { getEventById } from "@/lib/data";

export type SeatLockStatus = "active" | "converted" | "expired" | "released";

export type SeatLock = {
  id: string;
  eventId: string;
  quantity: number;
  status: SeatLockStatus;
  createdAt: number;
  expiresAt: number;
  orderId?: string;
  ticketCode?: string;
};

type LockGlobal = typeof globalThis & {
  __lockitinSeatLocks?: Map<string, SeatLock>;
  __lockitinConfirmedSeats?: Map<string, number>;
};

const lockGlobal = globalThis as LockGlobal;
const locks = (lockGlobal.__lockitinSeatLocks ??= new Map<string, SeatLock>());
const confirmedSeats = (lockGlobal.__lockitinConfirmedSeats ??= new Map<string, number>());

const LOCK_DURATION_MS = 5 * 60 * 1000;
const GRACE_PERIOD_MS = 15 * 1000;

function expireStaleLocks(now = Date.now()) {
  for (const lock of locks.values()) {
    if (lock.status === "active" && lock.expiresAt + GRACE_PERIOD_MS < now) {
      lock.status = "expired";
    }
  }
}

export function getReservedSeats(eventId: string, now = Date.now()) {
  expireStaleLocks(now);
  let reserved = 0;

  for (const lock of locks.values()) {
    if (lock.eventId === eventId && lock.status === "active" && lock.expiresAt + GRACE_PERIOD_MS >= now) {
      reserved += lock.quantity;
    }
  }

  return reserved;
}

export function createSeatLock(eventId: string, quantity: number) {
  const event = getEventById(eventId);

  if (!event) {
    return { ok: false as const, error: "Event tidak ditemukan." };
  }

  expireStaleLocks();
  const now = Date.now();
  const sold = event.sold + (confirmedSeats.get(eventId) ?? 0);
  const reserved = getReservedSeats(eventId, now);
  const available = Math.max(event.capacity - sold - reserved, 0);

  if (quantity < 1 || quantity > 4) {
    return { ok: false as const, error: "Jumlah peserta harus 1 sampai 4." };
  }

  if (available < quantity) {
    return {
      ok: false as const,
      error: available === 0 ? "Kursi sudah penuh." : `Sisa ${available} kursi.`,
      remaining: available,
    };
  }

  const lock: SeatLock = {
    id: crypto.randomUUID(),
    eventId,
    quantity,
    status: "active",
    createdAt: now,
    expiresAt: now + LOCK_DURATION_MS,
  };

  locks.set(lock.id, lock);

  return {
    ok: true as const,
    lock,
    remaining: available - quantity,
  };
}

export function releaseSeatLock(id: string) {
  const lock = locks.get(id);
  if (!lock) return false;
  if (lock.status === "active") lock.status = "released";
  return true;
}

export function confirmSeatLock(id: string) {
  const lock = locks.get(id);
  const now = Date.now();

  if (!lock) {
    return { ok: false as const, error: "Lock tidak ditemukan." };
  }

  if (lock.status === "converted") {
    return {
      ok: true as const,
      orderId: lock.orderId ?? "",
      ticketCode: lock.ticketCode ?? "",
      alreadyConfirmed: true,
    };
  }

  if (lock.status !== "active" || lock.expiresAt + GRACE_PERIOD_MS < now) {
    if (lock.status === "active") lock.status = "expired";
    return { ok: false as const, error: "Kursi sudah dilepas. Silakan pilih ulang." };
  }

  lock.status = "converted";
  lock.orderId = `KMP-${now.toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;
  lock.ticketCode = `TKT-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  confirmedSeats.set(lock.eventId, (confirmedSeats.get(lock.eventId) ?? 0) + lock.quantity);

  return {
    ok: true as const,
    orderId: lock.orderId,
    ticketCode: lock.ticketCode,
    alreadyConfirmed: false,
  };
}
