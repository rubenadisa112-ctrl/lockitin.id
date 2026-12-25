"use client";

import Link from "next/link";
import { CalendarDays, CheckCircle2, Clock3, MapPin, Ticket as TicketIcon } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useDemo } from "@/components/demo-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { formatEventDate, formatEventTime } from "@/lib/utils";

type TicketListProps = {
  siteUrl?: string;
};

export function TicketList({ siteUrl = "https://lockitin.id" }: TicketListProps) {
  const { tickets, events, user } = useDemo();
  const eventById = new Map(events.map((event) => [event.id, event]));
  const myTickets = user
    ? tickets.filter((ticket) => ticket.userId === user.id)
    : [];
  const items = myTickets.map((ticket) => ({
    ticket,
    event: eventById.get(ticket.eventId) ?? null,
  }));
  return (
    <>
      <SiteHeader variant="dashboard" />
      <main className="flex-1">
        <div className="mx-auto max-w-[1080px] px-5 pb-20 pt-9 sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="lx-eyebrow text-muted">
                Tiket saya
              </p>
              <h1 className="type-h1 mt-3 tracking-[-0.04em] text-ink">
                E-tiket yang kamu punya.
              </h1>
              <p className="type-support mt-3 max-w-[560px] text-muted">
                Tunjukkan QR di lokasi saat check-in. Setiap tiket hanya bisa check-in satu kali
                dan tercatat di event yang sesuai.
              </p>
            </div>
            <span className="type-label inline-flex w-fit items-center gap-2 rounded-full border border-line bg-paper px-4 py-2 tabular-nums text-ink">
              <TicketIcon className="h-4 w-4 text-muted" />
              {items.length} tiket
            </span>
          </div>

          {items.length === 0 ? (
            <div className="mt-9 rounded-[20px] border border-line bg-paper p-8 text-center sm:p-12">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-[12px] border border-line bg-subtle text-ink">
                <TicketIcon className="h-6 w-6" />
              </span>
              <h2 className="type-h2 mt-5 tracking-[-0.035em] text-ink">
                Belum ada tiket.
              </h2>
              <p className="type-support mx-auto mt-3 max-w-[420px] text-muted">
                Pilih event yang cocok di beranda, amankan kursi, lalu e-tiket akan muncul di
                halaman ini.
              </p>
              <Link
                href="/#discover"
                className="lx-btn lx-btn-primary mt-6 h-12 px-5"
              >
                Jelajahi event
              </Link>
            </div>
          ) : (
            <div className="mt-8 grid gap-5">
              {items.map(({ ticket, event }) => (
                <article
                  key={ticket.id}
                  className="overflow-hidden rounded-[20px] border border-line bg-paper shadow-[0_1px_2px_rgba(0,0,0,0.04),0_18px_40px_-30px_rgba(0,0,0,0.2)]"
                >
                  <div className="grid md:grid-cols-[minmax(0,1fr)_220px]">
                    <div className="p-5 sm:p-7">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={
                            ticket.checkedInAt
                              ? "type-label rounded-full bg-success-soft px-3 py-1.5 uppercase tracking-[0.1em] text-success-text"
                              : "type-label rounded-full bg-primary px-3 py-1.5 uppercase tracking-[0.1em] text-on-primary"
                          }
                        >
                          {ticket.checkedInAt ? "Sudah check-in" : "E-tiket aktif"}
                        </span>
                        <span className="type-label rounded-full bg-subtle px-3 py-1.5 font-body tabular-nums tracking-[0.08em] text-accent">
                          {ticket.ticketCode}
                        </span>
                      </div>
                      <h2 className="type-h3 mt-4 tracking-[-0.03em] text-ink">
                        {event?.title ?? "Event lockitin"}
                      </h2>
                      <p className="type-support mt-2 text-muted">
                        Atas nama <span className="font-bold text-ink">{ticket.attendeeName}</span> ·{" "}
                        {ticket.attendeeEmail}
                      </p>

                      {event ? (
                        <div className="type-support mt-5 grid gap-3 sm:grid-cols-2">
                          <p className="flex items-start gap-2 text-muted">
                            <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
                            <span className="font-semibold text-ink">
                              {formatEventDate(event.date)} ·{" "}
                              {formatEventTime(event.date, event.endTime)}
                            </span>
                          </p>
                          <p className="flex items-start gap-2 text-muted">
                            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
                            <span className="font-semibold text-ink">
                              {event.venue}, {event.area}
                            </span>
                          </p>
                        </div>
                      ) : null}

                      <div className="type-label mt-5 grid gap-3 border-t border-dashed border-line pt-4 tabular-nums sm:grid-cols-3">
                        <div>
                          <p className="font-bold uppercase tracking-[0.12em] text-muted">Order ID</p>
                          <p className="mt-1 break-all font-semibold text-ink">{ticket.orderId}</p>
                        </div>
                        <div>
                          <p className="font-bold uppercase tracking-[0.12em] text-muted">Dibeli</p>
                          <p className="mt-1 font-semibold text-ink">
                            {new Intl.DateTimeFormat("id-ID", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            }).format(new Date(ticket.createdAt))}
                          </p>
                        </div>
                        <div>
                          <p className="font-bold uppercase tracking-[0.12em] text-muted">Status</p>
                          <p className="mt-1 flex items-center gap-1.5 font-semibold text-ink">
                            {ticket.checkedInAt ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5 text-success-text" />
                                Check-in tercatat
                              </>
                            ) : (
                              <>
                                <Clock3 className="h-3.5 w-3.5 text-accent" />
                                Belum check-in
                              </>
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="relative flex flex-col items-center justify-center border-t-2 border-dashed border-line bg-subtle p-5 md:border-l-2 md:border-t-0">
                      <div className="rounded-[12px] bg-white p-3 shadow-sm">
                        <QRCodeSVG
                          value={`${siteUrl}/t/${ticket.ticketCode}?order=${ticket.orderId}`}
                          size={148}
                          bgColor="#ffffff"
                          fgColor="#000000"
                          level="M"
                        />
                      </div>
                      <p className="type-label mt-3 text-center uppercase tracking-[0.12em] text-muted">
                        Scan saat check-in
                      </p>
                      {event ? (
                        <Link
                          href={`/events/${event.slug}`}
                          className="type-action mt-3 text-accent underline underline-offset-4"
                        >
                          Lihat detail event
                        </Link>
                      ) : null}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
