"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  ShieldCheck,
  Ticket as TicketIcon,
} from "lucide-react";
import { useDemo } from "@/components/demo-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { formatEventDate, formatEventTime } from "@/lib/utils";

export function PublicTicketClient({ code }: { code: string }) {
  const { hydrated, tickets, events } = useDemo();
  const normalized = code.trim().toUpperCase();
  const ticket = tickets.find(
    (item) => item.ticketCode.toUpperCase() === normalized,
  );
  const event = ticket ? events.find((item) => item.id === ticket.eventId) : null;

  if (!hydrated) {
    return (
      <>
        <SiteHeader />
        <main className="flex flex-1 items-center justify-center px-5 py-20 text-sm font-bold text-muted">
          Memuat tiket...
        </main>
        <SiteFooter />
      </>
    );
  }

  if (!ticket) {
    return (
      <>
        <SiteHeader />
        <main className="flex flex-1 items-center justify-center px-5 py-20">
          <div className="max-w-[480px] text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-[12px] border border-line bg-subtle text-ink">
              <TicketIcon className="h-6 w-6" />
            </span>
            <p className="lx-eyebrow mt-6 text-muted">
              E-tiket tidak ditemukan
            </p>
            <h1 className="type-h1 mt-3 tracking-[-0.04em] text-ink">
              Kode tiket tidak ada di browser ini.
            </h1>
            <p className="type-support mx-auto mt-3 max-w-[420px] text-muted">
              Di mode demo, data tiket hanya tersimpan di localStorage browser yang sama.
              Pastikan kamu membuka tautan dari perangkat/browser yang dipakai checkout.
            </p>
            <Link href="/tiket" className="lx-btn lx-btn-primary mt-7 h-12 px-5">
              <TicketIcon className="h-4 w-4" />
              Buka tiket saya
            </Link>
          </div>
        </main>
        <SiteFooter />
      </>
    );
  }

  const checkedIn = Boolean(ticket.checkedInAt);

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-[680px] px-5 pb-20 pt-10 sm:px-8">
          <div className="text-center">
            <span
              className={
                checkedIn
                  ? "type-label inline-flex items-center gap-2 rounded-full bg-success-soft px-3 py-1.5 uppercase tracking-[0.13em] text-success-text"
                  : "type-label inline-flex items-center gap-2 rounded-full bg-subtle px-3 py-1.5 uppercase tracking-[0.13em] text-ink"
              }
            >
              {checkedIn ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <TicketIcon className="h-3.5 w-3.5" />
              )}
              {checkedIn ? "Tiket sudah check-in" : "E-tiket terverifikasi"}
            </span>
            <h1 className="type-h1 mt-4 tracking-[-0.04em] text-ink">
              {event?.title ?? "Tiket lockitin"}
            </h1>
            <p className="type-support mt-3 text-muted">
              Atas nama <span className="font-bold text-ink">{ticket.attendeeName}</span>
            </p>
          </div>

          <div className="mt-8 overflow-hidden rounded-[20px] border border-line bg-paper shadow-[0_1px_2px_rgba(0,0,0,0.04),0_20px_50px_-34px_rgba(0,0,0,0.25)]">
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="type-label rounded-full bg-subtle px-3 py-1.5 tabular-nums tracking-[0.08em] text-ink">
                  {ticket.ticketCode}
                </span>
                <span className="type-label rounded-full bg-subtle px-3 py-1.5 uppercase tabular-nums tracking-[0.1em] text-muted">
                  Order {ticket.orderId.slice(0, 8)}
                </span>
              </div>

              {event ? (
                <div className="type-support mt-6 grid gap-3 sm:grid-cols-2">
                  <p className="flex items-start gap-2.5 text-ink/80">
                    <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
                    <span>
                      <span className="font-bold text-ink">
                        {formatEventDate(event.date)}
                      </span>
                      <br />
                      {formatEventTime(event.date, event.endTime)}
                    </span>
                  </p>
                  <p className="flex items-start gap-2.5 text-ink/80">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
                    <span>
                      <span className="font-bold text-ink">{event.venue}</span>
                      <br />
                      {event.area}, Bali
                    </span>
                  </p>
                </div>
              ) : null}

              <div
                className={
                  checkedIn
                    ? "type-support mt-6 flex items-start gap-2.5 rounded-[12px] bg-success-soft p-4 text-success-text"
                    : "type-support mt-6 flex items-start gap-2.5 rounded-[12px] bg-subtle p-4 text-muted"
                }
              >
                {checkedIn ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <Clock3 className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span>
                  {checkedIn && ticket.checkedInAt
                    ? `Check-in tercatat pada ${new Intl.DateTimeFormat("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      }).format(new Date(ticket.checkedInAt))} WITA.`
                    : "Tiket aktif dan belum digunakan. Tunjukkan halaman ini atau kode tiket ke organizer saat check-in."}
                </span>
              </div>

              <p className="type-support mt-4 flex items-start gap-2 text-muted">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                Halaman ini hanya menampilkan data tiket yang kodenya kamu pegang. Jangan bagikan
                tautan atau kode tiket ke orang lain.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            {event ? (
              <Link
                href={`/events/${event.slug}`}
                className="lx-btn lx-btn-primary h-12 px-5"
              >
                Lihat detail event
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : null}
            <Link
              href="/tiket"
              className="lx-btn h-12 justify-center border border-line bg-paper px-5 text-ink hover:bg-subtle"
            >
              <TicketIcon className="h-4 w-4" />
              Buka tiket saya
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
