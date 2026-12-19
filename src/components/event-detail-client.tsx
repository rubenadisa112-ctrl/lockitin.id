"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  AtSign,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
  Sparkles,
  Users,
} from "lucide-react";
import { useDemo } from "@/components/demo-provider";
import { BookingCard } from "@/components/booking-card";
import { EventCard } from "@/components/event-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  formatEventDate,
  formatEventTime,
  getRemaining,
} from "@/lib/utils";

export function EventDetailClient({ slug }: { slug: string }) {
  const { events } = useDemo();
  const liveEvents = events.filter((item) => item.status === "live");
  const event = liveEvents.find((item) => item.slug === slug);

  if (!event) {
    return (
      <>
        <SiteHeader />
        <main className="flex flex-1 items-center justify-center px-5 py-20">
          <div className="max-w-[520px] text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-subtle text-accent">
              <MapPin className="h-6 w-6" />
            </span>
            <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
              Event tidak ditemukan
            </p>
            <h1 className="mt-2 font-display text-[48px] leading-[0.94] tracking-[-0.03em] text-ink sm:text-[58px]">
              Acara ini belum tayang atau sudah berpindah.
            </h1>
            <p className="mx-auto mt-3 max-w-[420px] text-sm leading-6 text-muted">
              Event baru akan muncul setelah lolos validasi dan disetujui admin. Coba jelajahi
              acara lain yang sudah live.
            </p>
            <Link
              href="/#discover"
              className="mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-on-primary transition-all hover:-translate-y-0.5 hover:bg-primary-hover"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke beranda
            </Link>
          </div>
        </main>
        <SiteFooter />
      </>
    );
  }

  const remaining = getRemaining(event);
  const otherEvents = liveEvents
    .filter((item) => item.slug !== event.slug)
    .slice(0, 3);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${event.venue}, ${event.address}`,
  )}`;

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-[1180px] px-5 pb-20 pt-7 sm:px-8">
          <Link
            href="/#discover"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke semua event
          </Link>

          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div className="min-w-0">
              <div className="relative aspect-[16/10] overflow-hidden rounded-[30px] border border-line bg-subtle">
                <Image
                  src={event.image}
                  alt={event.imageAlt}
                  fill
                  preload
                  sizes="(max-width: 1024px) 100vw, 740px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-inverse/65 via-transparent to-transparent" />
                <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-paper/95 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-ink backdrop-blur">
                    {event.category}
                  </span>
                  <span className="rounded-full bg-primary px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-on-primary">
                    {event.area}
                  </span>
                  {event.highlight ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-ink">
                      <Sparkles className="h-3.5 w-3.5" />
                      Sorotan
                    </span>
                  ) : null}
                  {event.badge ? (
                    <span className="rounded-full bg-primary-soft px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-ink">
                      {event.badge}
                    </span>
                  ) : null}
                </div>
                <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center gap-2 text-xs font-bold text-on-inverse">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-inverse/60 px-3 py-1.5 backdrop-blur">
                    <Users className="h-3.5 w-3.5" />
                    {remaining === 0
                      ? "Kursi penuh"
                      : `Tersisa ${remaining} dari ${event.capacity} kursi`}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-inverse/60 px-3 py-1.5 backdrop-blur">
                    <Sparkles className="h-3.5 w-3.5" />
                    Kursi real-time
                  </span>
                </div>
              </div>

              <div className="mt-8">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
                  {event.host.name} mempersembahkan
                </p>
                <h1 className="mt-2 max-w-[760px] font-display text-[48px] leading-[0.93] tracking-[-0.03em] text-ink sm:text-[64px]">
                  {event.title}
                </h1>
                <p className="mt-4 max-w-[680px] text-[17px] leading-7 text-muted">
                  {event.tagline}
                </p>

                <div className="mt-7 grid gap-3 sm:grid-cols-3">
                  <div className="flex items-start gap-3 rounded-2xl border border-line bg-paper p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-accent">
                      <CalendarDays className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                        Tanggal
                      </p>
                      <p className="mt-0.5 text-sm font-extrabold leading-5 text-ink">
                        {formatEventDate(event.date)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-2xl border border-line bg-paper p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-accent">
                      <Clock3 className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                        Waktu
                      </p>
                      <p className="mt-0.5 text-sm font-extrabold leading-5 text-ink">
                        {formatEventTime(event.date, event.endTime)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-2xl border border-line bg-paper p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-accent">
                      <MapPin className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                        Lokasi
                      </p>
                      <p className="mt-0.5 text-sm font-extrabold leading-5 text-ink">
                        {event.venue}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <section className="mt-10 border-t border-line pt-8">
                <h2 className="font-display text-[34px] leading-none tracking-[-0.02em] text-ink">
                  Tentang event ini
                </h2>
                <p className="mt-4 max-w-[720px] text-[15px] leading-8 text-muted">
                  {event.description}
                </p>
              </section>

              <section className="mt-9">
                <h2 className="text-lg font-extrabold tracking-[-0.02em] text-ink">
                  Yang akan kamu dapatkan
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {event.highlights.map((highlight, index) => (
                    <div
                      key={highlight}
                      className="rounded-2xl border border-line bg-paper p-4"
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-subtle text-accent">
                        {index === 0 ? (
                          <Sparkles className="h-4 w-4" />
                        ) : (
                          <Check className="h-4 w-4" />
                        )}
                      </span>
                      <p className="mt-3 text-sm font-semibold leading-6 text-ink">
                        {highlight}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="mt-9 grid gap-4 sm:grid-cols-2">
                <div className="rounded-[24px] border border-line bg-paper p-5">
                  <h3 className="text-sm font-extrabold uppercase tracking-[0.1em] text-accent">
                    Sudah termasuk
                  </h3>
                  <ul className="mt-4 space-y-2.5">
                    {event.includes.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm leading-6 text-ink/85"
                      >
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-secondary text-accent">
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-[24px] border border-line bg-paper p-5">
                  <h3 className="text-sm font-extrabold uppercase tracking-[0.1em] text-accent">
                    Perlu diketahui
                  </h3>
                  <ul className="mt-4 space-y-2.5">
                    {event.goodToKnow.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm leading-6 text-ink/85"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </section>

              <section className="mt-9 rounded-[26px] border border-line bg-paper p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-base font-extrabold text-on-inverse"
                      style={{ backgroundColor: event.host.color }}
                    >
                      {event.host.initials}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-extrabold text-ink">
                          {event.host.name}
                        </h3>
                        {event.host.verified ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-accent">
                            <Sparkles className="h-3 w-3" />
                            Verified host
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-xs font-semibold text-muted">
                        {event.host.handle} · {event.host.eventsHosted} event
                        diselenggarakan
                      </p>
                    </div>
                  </div>
                  <a
                    href={event.host.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-10 w-fit items-center gap-2 rounded-full border border-line px-4 text-sm font-bold text-ink transition-colors hover:bg-subtle"
                  >
                    <AtSign className="h-4 w-4" />
                    Instagram
                  </a>
                </div>
                <p className="mt-4 max-w-[680px] text-sm leading-6 text-muted">
                  {event.host.bio}
                </p>
              </section>

              <section className="mt-9">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-[32px] leading-none tracking-[-0.02em] text-ink">
                    Lokasi
                  </h2>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-accent underline underline-offset-4"
                  >
                    Buka di Maps
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
                <div className="dot-grid relative mt-4 overflow-hidden rounded-[26px] border border-line bg-secondary/60 p-6">
                  <div className="absolute right-5 top-5 h-28 w-28 rounded-full border-[18px] border-paper/70" />
                  <div className="relative flex min-h-[170px] flex-col justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-on-primary shadow-[0_0_0_8px_rgba(201,137,107,0.18)]">
                      <MapPin className="h-5 w-5" />
                    </span>
                    <div className="mt-8 rounded-2xl bg-paper/95 p-4 backdrop-blur sm:max-w-sm">
                      <p className="text-sm font-extrabold text-ink">{event.venue}</p>
                      <p className="mt-1 text-xs leading-5 text-muted">{event.address}</p>
                      <p className="mt-2 text-[11px] font-semibold text-accent">
                        {event.area} · Bali
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            </div>

            <div className="lg:sticky lg:top-24 lg:self-start">
              <BookingCard event={event} />
            </div>
          </div>

          <section className="mt-20 border-t border-line pt-12">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
                  Jangan berhenti di satu event
                </p>
                <h2 className="mt-2 font-display text-[38px] leading-none tracking-[-0.02em] text-ink sm:text-[46px]">
                  Mungkin kamu juga suka.
                </h2>
              </div>
              <Link
                href="/#discover"
                className="hidden items-center gap-1 text-sm font-bold text-accent underline underline-offset-4 sm:inline-flex"
              >
                Lihat semua
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {otherEvents.map((item) => (
                <EventCard key={item.id} event={item} />
              ))}
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
