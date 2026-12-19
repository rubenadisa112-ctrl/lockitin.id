"use client";

import Link from "next/link";
import { CalendarDays, CheckCircle2, Clock3, MapPin, Ticket as TicketIcon } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { EventItem, TicketRecord } from "@/lib/types";
import { formatEventDate, formatEventTime } from "@/lib/utils";

type TicketListProps = {
  tickets: Array<{ ticket: TicketRecord; event: EventItem | null }>;
  siteUrl: string;
};

export function TicketList({ tickets, siteUrl }: TicketListProps) {
  return (
    <>
      <SiteHeader variant="dashboard" />
      <main className="flex-1">
        <div className="mx-auto max-w-[1080px] px-5 pb-20 pt-9 sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
                Tiket saya
              </p>
              <h1 className="mt-2 font-display text-[48px] leading-[0.92] tracking-[-0.03em] text-ink sm:text-[58px]">
                E-tiket yang kamu punya.
              </h1>
              <p className="mt-3 max-w-[560px] text-sm leading-7 text-muted">
                Tunjukkan QR di lokasi saat check-in. Setiap tiket hanya bisa check-in satu kali
                dan tercatat di event yang sesuai.
              </p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-paper px-4 py-2 text-xs font-bold text-ink">
              <TicketIcon className="h-4 w-4 text-accent" />
              {tickets.length} tiket
            </span>
          </div>

          {tickets.length === 0 ? (
            <div className="mt-9 rounded-[30px] border border-line bg-paper p-8 text-center sm:p-12">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-subtle text-accent">
                <TicketIcon className="h-6 w-6" />
              </span>
              <h2 className="mt-5 font-display text-[36px] leading-none tracking-[-0.02em] text-ink">
                Belum ada tiket.
              </h2>
              <p className="mx-auto mt-3 max-w-[420px] text-sm leading-6 text-muted">
                Pilih event yang cocok di beranda, amankan kursi, lalu e-tiket akan muncul di
                halaman ini.
              </p>
              <Link
                href="/#discover"
                className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-on-primary transition-all hover:-translate-y-0.5 hover:bg-primary-hover"
              >
                Jelajahi event
              </Link>
            </div>
          ) : (
            <div className="mt-8 grid gap-5">
              {tickets.map(({ ticket, event }) => (
                <article
                  key={ticket.id}
                  className="overflow-hidden rounded-[28px] border border-line bg-paper shadow-[0_22px_60px_-45px_rgba(61,48,43,0.45)]"
                >
                  <div className="grid md:grid-cols-[minmax(0,1fr)_220px]">
                    <div className="p-5 sm:p-7">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={
                            ticket.checkedInAt
                              ? "rounded-full bg-success-soft px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-success-text"
                              : "rounded-full bg-primary px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-on-primary"
                          }
                        >
                          {ticket.checkedInAt ? "Sudah check-in" : "E-tiket aktif"}
                        </span>
                        <span className="rounded-full bg-subtle px-3 py-1.5 font-mono text-[10px] font-bold tracking-[0.08em] text-accent">
                          {ticket.ticketCode}
                        </span>
                      </div>
                      <h2 className="mt-4 font-display text-[34px] leading-[0.96] tracking-[-0.02em] text-ink">
                        {event?.title ?? "Event lockitin"}
                      </h2>
                      <p className="mt-2 text-xs font-semibold text-muted">
                        Atas nama <span className="font-bold text-ink">{ticket.attendeeName}</span> ·{" "}
                        {ticket.attendeeEmail}
                      </p>

                      {event ? (
                        <div className="mt-5 grid gap-3 text-xs sm:grid-cols-2">
                          <p className="flex items-start gap-2 text-muted">
                            <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                            <span className="font-semibold text-ink">
                              {formatEventDate(event.date)} ·{" "}
                              {formatEventTime(event.date, event.endTime)}
                            </span>
                          </p>
                          <p className="flex items-start gap-2 text-muted">
                            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                            <span className="font-semibold text-ink">
                              {event.venue}, {event.area}
                            </span>
                          </p>
                        </div>
                      ) : null}

                      <div className="mt-5 grid gap-3 border-t border-dashed border-line pt-4 text-[11px] sm:grid-cols-3">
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
                      <div className="rounded-[20px] bg-white p-3 shadow-sm">
                        <QRCodeSVG
                          value={`${siteUrl}/t/${ticket.ticketCode}?order=${ticket.orderId}`}
                          size={148}
                          bgColor="#ffffff"
                          fgColor="#3d302b"
                          level="M"
                        />
                      </div>
                      <p className="mt-3 text-center text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                        Scan saat check-in
                      </p>
                      {event ? (
                        <Link
                          href={`/events/${event.slug}`}
                          className="mt-3 text-[11px] font-bold text-accent underline underline-offset-4"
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
