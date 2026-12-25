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
  Star,
  Users,
} from "lucide-react";
import { useDemo } from "@/components/demo-provider";
import { BookingCard } from "@/components/booking-card";
import { EventCard } from "@/components/event-card";
import { EventReviews } from "@/components/event-reviews";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { AgentChatWidget } from "@/components/agent-chat-widget";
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
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-[12px] border border-line bg-subtle text-ink">
              <MapPin className="h-6 w-6" />
            </span>
            <p className="lx-eyebrow mt-6 text-muted">
              Event tidak ditemukan
            </p>
            <h1 className="type-h1 mt-3 tracking-[-0.04em] text-ink">
              Acara ini belum tayang atau sudah berpindah.
            </h1>
            <p className="type-support mx-auto mt-3 max-w-[420px] text-muted">
              Event baru akan muncul setelah lolos validasi dan disetujui admin. Coba jelajahi
              acara lain yang sudah live.
            </p>
            <Link
              href="/#discover"
              className="lx-btn lx-btn-primary mt-7 h-12 px-5"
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
            className="type-action inline-flex items-center gap-1.5 text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke semua event
          </Link>

          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div className="min-w-0">
              <div className="relative aspect-[16/10] overflow-hidden rounded-[16px] border border-line bg-subtle">
                <Image
                  src={event.image}
                  alt={event.imageAlt}
                  fill
                  preload
                  sizes="(max-width: 1024px) 100vw, 740px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                  <span className="type-label rounded-full bg-white/95 px-3 py-1.5 uppercase tracking-[0.12em] text-black backdrop-blur">
                    {event.category}
                  </span>
                  <span className="type-label rounded-full bg-black px-3 py-1.5 uppercase tracking-[0.12em] text-white">
                    {event.area}
                  </span>
                  {event.highlight ? (
                    <span className="type-label inline-flex items-center gap-1 rounded-full bg-[#c1fbd4] px-3 py-1.5 uppercase tracking-[0.12em] text-[#0a5c2b]">
                      <Sparkles className="h-3.5 w-3.5" />
                      Sorotan
                    </span>
                  ) : null}
                  {event.badge ? (
                    <span className="type-label rounded-full border border-white/30 bg-black/50 px-3 py-1.5 uppercase tracking-[0.12em] text-white backdrop-blur">
                      {event.badge}
                    </span>
                  ) : null}
                </div>
                <div className="type-label absolute bottom-4 left-4 right-4 flex flex-wrap items-center gap-2 tabular-nums text-white">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 backdrop-blur">
                    <Users className="h-3.5 w-3.5" />
                    {remaining === 0
                      ? "Kursi penuh"
                      : `Tersisa ${remaining} dari ${event.capacity} kursi`}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 backdrop-blur">
                    <Sparkles className="h-3.5 w-3.5" />
                    Kursi real-time
                  </span>
                </div>
              </div>

              <div className="mt-8">
                <p className="lx-eyebrow text-muted">
                  {event.host.name} mempersembahkan
                </p>
                <h1 className="type-h1 mt-3 max-w-[780px] tracking-[-0.04em] text-ink">
                  {event.title}
                </h1>
                <p className="type-body mt-5 max-w-[680px] text-muted">
                  {event.tagline}
                </p>

                {event.reviewCount && event.reviewCount > 0 ? (
                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    <span className="type-label inline-flex items-center gap-1 rounded-full border border-line bg-paper px-3 py-1 tabular-nums text-ink">
                      <Star className="h-3.5 w-3.5 fill-black text-black" />
                      {(event.rating ?? 0).toFixed(1)}
                    </span>
                    <a
                      href="#ulasan"
                      className="type-support text-muted underline underline-offset-4 transition-colors hover:text-accent"
                    >
                      {event.reviewCount} ulasan peserta
                    </a>
                  </div>
                ) : null}

                <div className="mt-7 grid gap-3 sm:grid-cols-3">
                  <div className="flex items-start gap-3 rounded-[12px] border border-line bg-paper p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-subtle text-ink">
                      <CalendarDays className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="type-label uppercase tracking-[0.12em] text-muted">
                        Tanggal
                      </p>
                      <p className="mt-0.5 text-sm font-semibold tabular-nums text-ink">
                        {formatEventDate(event.date)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-[12px] border border-line bg-paper p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-subtle text-ink">
                      <Clock3 className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="type-label uppercase tracking-[0.12em] text-muted">
                        Waktu
                      </p>
                      <p className="mt-0.5 text-sm font-semibold tabular-nums text-ink">
                        {formatEventTime(event.date, event.endTime)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-[12px] border border-line bg-paper p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-subtle text-ink">
                      <MapPin className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="type-label uppercase tracking-[0.12em] text-muted">
                        Lokasi
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-ink">
                        {event.venue}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <section className="mt-10 border-t border-line pt-8">
                <h2 className="type-h2 tracking-[-0.03em] text-ink">
                  Tentang event ini
                </h2>
                <p className="type-body mt-4 max-w-[720px] text-muted">
                  {event.description}
                </p>
              </section>

              <section className="mt-9">
                <h2 className="type-h3 tracking-[-0.02em] text-ink">
                  Yang akan kamu dapatkan
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {event.highlights.map((highlight, index) => (
                    <div
                      key={highlight}
                      className="rounded-[12px] border border-line bg-paper p-4"
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-subtle text-ink">
                        {index === 0 ? (
                          <Sparkles className="h-4 w-4" />
                        ) : (
                          <Check className="h-4 w-4" />
                        )}
                      </span>
                      <p className="type-support mt-3 text-ink">
                        {highlight}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="mt-9 grid gap-4 sm:grid-cols-2">
                <div className="rounded-[12px] border border-line bg-paper p-5">
                  <h3 className="lx-eyebrow text-muted">
                    Sudah termasuk
                  </h3>
                  <ul className="mt-4 space-y-2.5">
                    {event.includes.map((item) => (
                      <li
                        key={item}
                        className="type-support flex items-start gap-2.5 text-ink/85"
                      >
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-secondary text-accent">
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-[12px] border border-line bg-paper p-5">
                  <h3 className="lx-eyebrow text-muted">
                    Perlu diketahui
                  </h3>
                  <ul className="mt-4 space-y-2.5">
                    {event.goodToKnow.map((item) => (
                      <li
                        key={item}
                        className="type-support flex items-start gap-2.5 text-ink/85"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </section>

              <section className="mt-9 rounded-[16px] border border-line bg-paper p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <span
                      className="type-label flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-white"
                      style={{ backgroundColor: event.host.color }}
                    >
                      {event.host.initials}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="type-h3 text-ink">
                          {event.host.name}
                        </h3>
                        {event.host.verified ? (
                          <span className="type-label inline-flex items-center gap-1 rounded-full bg-[#c1fbd4] px-2 py-0.5 uppercase tracking-[0.08em] text-[#0a5c2b]">
                            <Sparkles className="h-3 w-3" />
                            Verified host
                          </span>
                        ) : null}
                      </div>
                      <p className="type-label mt-1 tabular-nums text-muted">
                        {event.host.handle} · {event.host.eventsHosted} event
                        diselenggarakan
                      </p>
                    </div>
                  </div>
                  <a
                    href={event.host.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="type-action inline-flex h-10 w-fit items-center gap-2 rounded-full border border-line px-4 text-ink transition-colors hover:bg-subtle"
                  >
                    <AtSign className="h-4 w-4" />
                    Instagram
                  </a>
                </div>
                <p className="type-support mt-4 max-w-[680px] text-muted">
                  {event.host.bio}
                </p>
              </section>

              <EventReviews
                slug={event.slug}
                initialSummary={{
                  average: event.rating ?? 0,
                  count: event.reviewCount ?? 0,
                }}
              />

              <section className="mt-9">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="type-h2 tracking-[-0.03em] text-ink">
                    Lokasi
                  </h2>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="type-action inline-flex items-center gap-1 text-ink underline underline-offset-4"
                  >
                    Buka di Maps
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
                <div className="relative mt-4 overflow-hidden rounded-[16px] border border-line bg-subtle p-6">
                  <div className="absolute right-5 top-5 h-28 w-28 rounded-full border-[18px] border-paper/70" />
                  <div className="relative flex min-h-[170px] flex-col justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-on-primary">
                      <MapPin className="h-5 w-5" />
                    </span>
                    <div className="mt-8 rounded-[10px] border border-line bg-paper/95 p-4 backdrop-blur sm:max-w-sm">
                      <p className="text-sm font-semibold text-ink">{event.venue}</p>
                      <p className="type-support mt-1 text-muted">{event.address}</p>
                      <p className="type-label mt-2 text-ink">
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
                <p className="lx-eyebrow text-muted">
                  Jangan berhenti di satu event
                </p>
                <h2 className="type-h2 mt-3 tracking-[-0.035em] text-ink">
                  Mungkin kamu juga suka.
                </h2>
              </div>
              <Link
                href="/#discover"
                className="type-action hidden items-center gap-1 text-ink underline underline-offset-4 sm:inline-flex"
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
      <AgentChatWidget slug={slug} />
    </>
  );
}
