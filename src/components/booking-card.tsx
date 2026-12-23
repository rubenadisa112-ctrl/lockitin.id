"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  LockKeyhole,
  LogIn,
  Minus,
  Plus,
  ShieldCheck,
  Timer,
  Users,
} from "lucide-react";
import { useDemo } from "@/components/demo-provider";
import {
  SERVICE_FEE_PER_TICKET,
  getBuyerTotal,
  getServiceFee,
} from "@/lib/plans";
import type { EventItem } from "@/lib/types";
import { cn, formatIDR, getRemaining } from "@/lib/utils";

export function BookingCard({ event }: { event: EventItem }) {
  const { user, openAuth } = useDemo();
  const remaining = getRemaining(event);
  const maxQuantity = Math.max(1, Math.min(4, remaining));
  const [quantity, setQuantity] = useState(1);

  const subtotal = event.price * quantity;
  const serviceFee = getServiceFee(event.price, quantity);
  const total = getBuyerTotal(event.price, quantity);
  const soldPercent = Math.min(100, Math.round((event.sold / event.capacity) * 100));
  const isFree = event.price === 0;
  const soldOut = remaining === 0;

  return (
    <aside className="rounded-[16px] border border-line bg-paper p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_18px_40px_-30px_rgba(0,0,0,0.2)] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="lx-eyebrow text-muted">
            {isFree ? "Reservasi gratis" : "Harga tiket"}
          </p>
          <p className="font-body mt-2 text-[1.75rem] font-bold leading-[1.2] tracking-[-0.03em] tabular-nums text-ink">
            {isFree ? "Gratis" : formatIDR(event.price)}
          </p>
          {!isFree ? (
            <p className="type-label mt-1 text-muted">per peserta</p>
          ) : null}
        </div>
        <span
          className={cn(
            "type-label inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 tabular-nums",
            remaining <= 5 ? "bg-warning-soft text-warning-text" : "border border-line bg-subtle text-muted",
          )}
        >
          <Users className="h-3.5 w-3.5" />
          {soldOut ? "Penuh" : `Sisa ${remaining} kursi`}
        </span>
      </div>

      <div className="mt-5">
        <div className="type-label flex items-center justify-between tabular-nums text-muted">
          <span>
            {event.sold} dari {event.capacity} kursi terisi
          </span>
          <span>{soldPercent}%</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-subtle">
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-700"
            style={{ width: `${soldPercent}%` }}
          />
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 rounded-[10px] border border-line bg-subtle p-3">
        <div>
          <p className="type-label text-ink">Jumlah peserta</p>
          <p className="type-label mt-0.5 tabular-nums text-muted">
            Maksimal {maxQuantity} per transaksi
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            disabled={quantity <= 1}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-paper text-ink transition-colors hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-35"
            aria-label="Kurangi jumlah peserta"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-6 text-center text-base font-bold tabular-nums text-ink">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.min(maxQuantity, value + 1))}
            disabled={quantity >= maxQuantity || soldOut}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-paper text-ink transition-colors hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-35"
            aria-label="Tambah jumlah peserta"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="type-support mt-5 space-y-2.5 tabular-nums">
        <div className="flex items-center justify-between gap-3 text-muted">
          <span>{isFree ? "Tiket gratis" : `Tiket × ${quantity}`}</span>
          <span className="font-semibold text-ink">
            {isFree ? "Rp 0" : formatIDR(subtotal)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-3 text-muted">
          <span>
            {isFree
              ? "Biaya layanan"
              : `Biaya layanan (${formatIDR(SERVICE_FEE_PER_TICKET)} × ${quantity})`}
          </span>
          <span className="font-semibold text-ink">
            {serviceFee === 0 ? "Rp 0" : formatIDR(serviceFee)}
          </span>
        </div>
        <div className="border-t border-dashed border-line pt-3">
          <div className="flex items-center justify-between gap-3">
            <span className="font-semibold text-ink">Total bayar</span>
            <span className="font-body text-[1.25rem] font-bold tracking-[-0.02em] tabular-nums text-ink">
              {formatIDR(total)}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-[10px] bg-subtle p-3.5">
        <p className="type-support flex items-start gap-2 text-muted">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
          {isFree
            ? "Event gratis tetap memakai reservasi kursi tanpa biaya layanan. Setelah data peserta diisi, reservasi langsung terkonfirmasi."
            : `Biaya layanan flat ${formatIDR(SERVICE_FEE_PER_TICKET)} per tiket berbayar. Komisi platform dipotong dari payout organizer, tiket refund dan event gratis bebas biaya layanan.`}
        </p>
      </div>

      {soldOut ? (
        <button
          type="button"
          disabled
          className="lx-btn mt-5 h-12 w-full cursor-not-allowed bg-secondary px-5 text-muted"
        >
          Kursi sudah penuh
        </button>
      ) : user ? (
        <Link
          href={`/checkout/${event.slug}?qty=${quantity}`}
          className="lx-btn lx-btn-primary mt-5 h-12 w-full px-5"
        >
          <LockKeyhole className="h-4 w-4" />
          Amankan Kursi
          <ArrowRight className="h-4 w-4" />
        </Link>
      ) : (
        <button
          type="button"
          onClick={() =>
            openAuth("login", `/checkout/${event.slug}?qty=${quantity}`)
          }
          className="lx-btn lx-btn-primary mt-5 h-12 w-full px-5"
        >
          <LogIn className="h-4 w-4" />
          Masuk untuk Amankan Kursi
          <ArrowRight className="h-4 w-4" />
        </button>
      )}

      <div className="type-label mt-4 flex items-center justify-center gap-1.5 text-muted">
        <Timer className="h-3.5 w-3.5 text-accent" />
        {user
          ? "Kursi dikunci 5 menit saat checkout"
          : "Masuk dulu, lalu kursi dikunci 5 menit saat checkout"}
      </div>

      <div className="mt-5 flex items-center gap-3 border-t border-line pt-4">
        <span
          className="type-label flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white"
          style={{ backgroundColor: event.host.color }}
        >
          {event.host.initials}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">{event.host.name}</p>
          <p className="type-label text-muted">
            {event.host.eventsHosted} event diselenggarakan · {event.host.handle}
          </p>
        </div>
      </div>
    </aside>
  );
}
