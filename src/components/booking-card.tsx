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
import type { EventItem } from "@/lib/types";
import { cn, formatIDR, getRemaining } from "@/lib/utils";

export function BookingCard({ event }: { event: EventItem }) {
  const { user, openAuth } = useDemo();
  const remaining = getRemaining(event);
  const maxQuantity = Math.max(1, Math.min(4, remaining));
  const [quantity, setQuantity] = useState(1);

  const subtotal = event.price * quantity;
  const soldPercent = Math.min(100, Math.round((event.sold / event.capacity) * 100));
  const isFree = event.price === 0;
  const soldOut = remaining === 0;

  return (
    <aside className="rounded-[28px] border border-line bg-paper p-5 shadow-[0_24px_60px_-40px_rgba(24,37,31,0.45)] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-muted">
            {isFree ? "Reservasi gratis" : "Harga tiket"}
          </p>
          <p className="mt-1 text-[34px] font-extrabold leading-none tracking-[-0.04em] text-ink">
            {isFree ? "Gratis" : formatIDR(event.price)}
          </p>
          {!isFree ? (
            <p className="mt-1 text-xs font-medium text-muted">per peserta</p>
          ) : null}
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold",
            remaining <= 5 ? "bg-coral-soft text-[#8f3823]" : "bg-mist text-forest",
          )}
        >
          <Users className="h-3.5 w-3.5" />
          {soldOut ? "Penuh" : `Sisa ${remaining} kursi`}
        </span>
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between text-[11px] font-semibold text-muted">
          <span>
            {event.sold} dari {event.capacity} kursi terisi
          </span>
          <span>{soldPercent}%</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-mist">
          <div
            className="h-full rounded-full bg-forest transition-[width] duration-700"
            style={{ width: `${soldPercent}%` }}
          />
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-line bg-cream/60 p-3">
        <div>
          <p className="text-xs font-bold text-ink">Jumlah peserta</p>
          <p className="mt-0.5 text-[11px] text-muted">
            Maksimal {maxQuantity} per transaksi
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            disabled={quantity <= 1}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-paper text-ink transition-colors hover:bg-mist disabled:cursor-not-allowed disabled:opacity-35"
            aria-label="Kurangi jumlah peserta"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-6 text-center text-base font-extrabold text-ink">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.min(maxQuantity, value + 1))}
            disabled={quantity >= maxQuantity || soldOut}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-paper text-ink transition-colors hover:bg-mist disabled:cursor-not-allowed disabled:opacity-35"
            aria-label="Tambah jumlah peserta"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-5 space-y-2.5 text-sm">
        <div className="flex items-center justify-between gap-3 text-muted">
          <span>{isFree ? "Tiket gratis" : `Tiket × ${quantity}`}</span>
          <span className="font-semibold text-ink">
            {isFree ? "Rp 0" : formatIDR(subtotal)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-3 text-muted">
          <span>Biaya tambahan pembeli</span>
          <span className="font-semibold text-forest">Rp 0</span>
        </div>
        <div className="border-t border-dashed border-line pt-3">
          <div className="flex items-center justify-between gap-3">
            <span className="font-bold text-ink">Total bayar</span>
            <span className="text-xl font-extrabold tracking-[-0.02em] text-ink">
              {formatIDR(subtotal)}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-2xl bg-mist p-3.5">
        <p className="flex items-start gap-2 text-[11px] leading-5 text-forest">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
          {isFree
            ? "Event gratis tetap memakai reservasi kursi. Setelah data peserta diisi, reservasi langsung terkonfirmasi."
            : "Harga yang kamu bayar sama dengan harga tiket. Biaya platform dipotong dari payout organizer sesuai paketnya."}
        </p>
      </div>

      {soldOut ? (
        <button
          type="button"
          disabled
          className="mt-5 inline-flex h-13 w-full cursor-not-allowed items-center justify-center rounded-2xl bg-line text-sm font-bold text-muted"
        >
          Kursi sudah penuh
        </button>
      ) : user ? (
        <Link
          href={`/checkout/${event.slug}?qty=${quantity}`}
          className="mt-5 inline-flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-ink px-5 text-sm font-bold text-paper shadow-[0_5px_0_#12382a] transition-all hover:-translate-y-0.5 hover:bg-forest active:translate-y-0 active:shadow-none"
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
          className="mt-5 inline-flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-ink px-5 text-sm font-bold text-paper shadow-[0_5px_0_#12382a] transition-all hover:-translate-y-0.5 hover:bg-forest active:translate-y-0 active:shadow-none"
        >
          <LogIn className="h-4 w-4" />
          Masuk untuk Amankan Kursi
          <ArrowRight className="h-4 w-4" />
        </button>
      )}

      <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] font-medium text-muted">
        <Timer className="h-3.5 w-3.5 text-coral" />
        {user
          ? "Kursi dikunci 5 menit saat checkout"
          : "Masuk dulu, lalu kursi dikunci 5 menit saat checkout"}
      </div>

      <div className="mt-5 flex items-center gap-3 border-t border-line pt-4">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-paper"
          style={{ backgroundColor: event.host.color }}
        >
          {event.host.initials}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-ink">{event.host.name}</p>
          <p className="text-[11px] text-muted">
            {event.host.eventsHosted} event diselenggarakan · {event.host.handle}
          </p>
        </div>
      </div>
    </aside>
  );
}
